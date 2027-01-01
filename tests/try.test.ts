import { execFile, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { availableParallelism, tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { afterAll, describe, expect, it } from 'vitest'
import { loadCourse } from '../content/load.ts'
import { fieldPcap } from '../shared/field-captures.ts'

const course = loadCourse(join(import.meta.dirname, '../content')), run = promisify(execFile)
const tries = course.stages.filter((s) => s.kind === 'lesson').flatMap((s) => s.steps[0].sections!.flatMap((x) => (x.tries ?? []).map((t) => ({ ...t, at: `${s.id}: ${t.title}` }))))
const shark = tries.filter((t) => t.tool === 'wireshark'), shell = tries.filter((t) => t.tool === 'powershell')
const pwsh = ['pwsh', join(process.env.HOME ?? '', '.dotnet/tools/pwsh')].find((p) => spawnSync(p, ['-v']).status === 0), hasTshark = spawnSync('tshark', ['-v']).status === 0
const dir = mkdtempSync(join(tmpdir(), 'netlab-try-'))
afterAll(() => rmSync(dir, { recursive: true, force: true }))

/** Everything the lessons may call. A misspelt or invented command is not on the list. */
const KNOWN = new Set(`ssh Clear-DnsClientCache Compare-Object ConvertFrom-Csv ConvertFrom-Json ConvertTo-Json Export-Csv Export-DhcpServer Find-NetRoute ForEach-Object Format-List Format-Table Get-CimInstance Get-Content Get-Date
Get-DhcpServerv4ScopeStatistics Get-DnsClient Get-DnsClientCache Get-DnsClientDohServerAddress Get-DnsClientGlobalSetting Get-DnsClientNrptPolicy Get-DnsClientServerAddress Get-FileHash Get-HotFix New-TimeSpan Get-Item Get-ItemProperty Get-LocalGroupMember Get-MpComputerStatus
Get-NetAdapter Get-NetAdapterAdvancedProperty Get-NetAdapterStatistics Get-NetConnectionProfile Get-NetFirewallPortFilter Get-NetFirewallProfile Get-NetFirewallRule Get-NetIPAddress Get-NetIPConfiguration Get-NetIPInterface Get-NetIPv6Protocol
Get-NetNeighbor Get-NetQosPolicy Get-NetRoute Get-NetTCPConnection Get-NetTCPSetting Get-NetUDPEndpoint Get-Process Get-Random Get-Service Get-SmbConnection Get-SmbShare Get-WinEvent Group-Object Invoke-Item Invoke-RestMethod Invoke-WebRequest Measure-Command
Measure-Object New-NetFirewallRule New-NetQosPolicy New-NetRoute Out-File Out-Null Out-String Read-Host Remove-Item Remove-NetFirewallRule Remove-NetNeighbor Remove-NetQosPolicy Remove-NetRoute Resolve-DnsName Select-Object Select-String
Set-Clipboard Sort-Object Start-Process Start-Sleep Start-Transcript Stop-Transcript Tee-Object Test-Connection Test-NetConnection Where-Object Write-Host
curl.exe docker ipconfig klist kubectl netsh nltest pathping ping ssh-keygen w32tm whoami wsl`.split(/\s+/).map((x) => x.toLowerCase()))
/** Commands that change something on the learner's computer. Each needs its undo in the same exercise, or is harmless. */
const UNDO: Record<string, string> = { 'new-netroute': 'remove-netroute', 'new-netfirewallrule': 'remove-netfirewallrule', 'new-netqospolicy': 'remove-netqospolicy', 'start-transcript': 'stop-transcript' }

const CHECK = `$ErrorActionPreference = 'Stop'; $PSStyle.OutputRendering = 'PlainText'
$r = foreach ($t in (Get-Content $env:TRY_FILE -Raw | ConvertFrom-Json)) {
  $e = $null; $ast = [Management.Automation.Language.Parser]::ParseInput($t.code, [ref]$null, [ref]$e)
  $own = $ast.FindAll({ $args[0] -is [Management.Automation.Language.FunctionDefinitionAst] }, $true).Name
  $cmd = @($ast.FindAll({ $args[0] -is [Management.Automation.Language.CommandAst] }, $true) | ForEach-Object { $_.GetCommandName() } | Where-Object { $_ -and $_ -notin $own })
  $new = @($ast.FindAll({ $args[0].GetType().Name -in 'TernaryExpressionAst', 'PipelineChainAst' }, $true)).Count
  $out = if ($t.output) { try { (& ([scriptblock]::Create($t.code)) | Out-String).Trim() } catch { "ERROR $_" } } else { '' }
  [pscustomobject]@{ errors = @($e | ForEach-Object Message); commands = $cmd; newer = $new; out = $out }
}
ConvertTo-Json @($r) -Depth 4 -Compress`

describe('exercises under the theory sections', () => {
  it('stand in every submodule, with both programs in every module', () => {
    for (const m of course.modules) {
      const own = tries.filter((t) => t.at.startsWith(`${m.id}/`)); for (const tool of ['wireshark', 'powershell']) expect(own.filter((t) => t.tool === tool).length, `${m.id} ${tool}`).toBeGreaterThanOrEqual(2)
      for (const s of m.subs) expect(own.some((t) => s.stages.some((x) => t.at.startsWith(`${x.id}: `))), `${m.id}/${s.id}`).toBe(true)
    }
    expect(shark.length).toBeGreaterThanOrEqual(140); expect(shell.length).toBeGreaterThanOrEqual(270)
    for (const t of tries) { expect(t.note.length, t.at).toBeGreaterThan(40); expect(new Set(t.commands.map((c) => c.text)).size, t.at).toBe(t.commands.length); expect(t.commands.length, t.at).toBeLessThanOrEqual(6) }
  })
  it.skipIf(!hasTshark)('every filter is valid and leaves over the stated number of packets', { timeout: 120_000 }, async () => {
    const bad: string[] = [], jobs = shark.flatMap((t) => t.commands.map((c) => ({ t, c }))), file = (id: string) => join(dir, `${id}.pcap`)
    for (const id of new Set(['first-look', ...shark.flatMap((t) => t.capture ?? [])])) writeFileSync(file(id), fieldPcap(id))
    await Promise.all(Array.from({ length: Math.min(6, availableParallelism() + 1) }, async () => {
      for (let j = jobs.pop(); j; j = jobs.pop()) {
        const { t, c } = j
        try { const n = (await run('tshark', ['-r', file(t.capture ?? 'first-look'), '-Y', c.text, '-T', 'fields', '-e', 'frame.number'])).stdout.split('\n').filter(Boolean).length; if (t.capture && n !== c.count) bad.push(`${t.at}: ${c.text} gives ${n}, stated ${c.count}`) } catch (e) { bad.push(`${t.at}: ${c.text}: ${(e as Error).message.slice(0, 200)}`) }
      }
    }))
    expect(bad).toEqual([])
  })
  it.skipIf(!pwsh)('every PowerShell exercise parses, uses known commands, tidies up and prints what is stated', { timeout: 120_000 }, async () => {
    const f = join(dir, 'try.json'), code = (t: (typeof shell)[number]) => t.commands.map((c) => c.text).join('\n'); writeFileSync(f, JSON.stringify(shell.map((t) => ({ code: code(t), output: !!t.output }))))
    const got = JSON.parse((await run(pwsh!, ['-NoProfile', '-NonInteractive', '-Command', CHECK], { env: { ...process.env, TRY_FILE: f }, maxBuffer: 1 << 24 })).stdout) as { errors: string[]; commands: string[]; newer: number; out: string }[]
    expect(got.length).toBe(shell.length); const flat = (s: string) => s.split('\n').map((x) => x.trimEnd()).filter(Boolean).join('\n').trim(), bad: string[] = []
    shell.forEach((t, i) => {
      const g = got[i], names = g.commands.map((c) => c.toLowerCase())
      if (g.errors.length) bad.push(`${t.at}: ${g.errors[0]}`); if (g.newer) bad.push(`${t.at}: syntax that Windows PowerShell 5.1 does not know`)
      for (const c of names) { if (!KNOWN.has(c) && !/\\program files\\wireshark\\/.test(c)) bad.push(`${t.at}: unknown command ${c}`); if (UNDO[c] && !names.includes(UNDO[c])) bad.push(`${t.at}: ${c} without ${UNDO[c]}`) }
      if (t.output && flat(g.out) !== flat(t.output)) bad.push(`${t.at}: prints ${g.out}, stated ${t.output}`)
    })
    expect(bad).toEqual([])
  })
})
