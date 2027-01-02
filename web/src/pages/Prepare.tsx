import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Back, useTitle } from '../ui/common.tsx'

const Cmd = ({ children }: { children: string }) => <pre translate="no" tabIndex={0}>{children}</pre>
const Out = ({ to, children }: { to: string; children: ReactNode }) => <a href={to} target="_blank" rel="noreferrer noopener">{children}</a>
const MESSAGES: [string, string, string][] = [
  ['File exists', 'The rooms or cables of your last attempt are still there.', 'Do the last step of the lab, the clean-up, and begin again with the step that builds them.'],
  ['Operation not permitted', 'You are not an administrator in this window.', 'Put sudo in front of the command, or type sudo -s once. Every new terminal needs it again.'],
  ['command not found', 'The program is not installed, or you are in the wrong system.', 'Do the installation step of the lab. On Windows, check that you are inside Ubuntu and not in PowerShell.'],
  ['Address already in use', 'Another program, often your own from the last attempt, still uses the port.', 'Stop it with Ctrl+C in its window, or choose another port in the command and in the test.'],
  ['The container name is already in use', 'A container from your last attempt still exists.', 'Remove it with docker rm -f and its name, then start it again.'],
  ['port is already allocated', 'Another container or program uses this port on your computer.', 'Look with docker ps, or change the first number in -p 8080:80.'],
  ['Cannot connect to the Docker daemon', 'Docker is installed but not running.', 'Start Docker Desktop and wait until it says that the engine is running. On Linux, start the service docker.'],
  ['You don’t have permission to capture', 'Wireshark may open files but not record.', 'Windows: install Npcap. macOS: install ChmodBPF from the Wireshark package. Linux: join the group wireshark, then sign out and in again.'],
]

export function Prepare() {
  useTitle('Prepare your lab')
  return (
    <div className="page prepare"><Back to="/labs">All labs</Back>
      <header className="page-head"><h1>Prepare your lab</h1><p className="muted">Once, before the first lab that needs it. Every part ends with a test, so that you know it works.</p></header>
      <nav className="actions" aria-label="On this page"><a className="btn small" href="#wireshark">Wireshark</a><a className="btn small" href="#linux">A Linux of your own</a><a className="btn small" href="#docker">Docker</a><a className="btn small" href="#packettracer">Packet Tracer</a><a className="btn small" href="#messages">Error messages</a><a className="btn small" href="#cleanup">Clean up</a></nav>
      <section className="panel"><h2>What do you need?</h2><ul>
        <li>Most labs need only Wireshark, or nothing but the command line you already have.</li>
        <li>Five labs need a Linux in which you may change everything.</li>
        <li>The Docker labs need about 4 GB of free memory and 10 GB of free disk space.</li>
        <li>Work only on your own computer and network. On a company or school computer, ask first.</li>
      </ul></section>

      <section id="wireshark"><h2>Wireshark</h2><ol>
        <li>Install Wireshark from its makers only. On Windows, accept Npcap when the installer offers it; on macOS, also install ChmodBPF from the same package. <Out to="https://www.wireshark.org/download.html">Download page</Out></li>
        <li>On Ubuntu, answer Yes when the installation asks whether ordinary users may record, then join the group. Sign out and in again afterwards.<Cmd>{'sudo apt update && sudo apt install wireshark\nsudo usermod -aG wireshark $USER'}</Cmd></li>
        <li>Test: start Wireshark. You must see your adapters, and a moving line beside the one in use. An empty list means that the permission from the step above is missing.</li>
      </ol></section>

      <section id="linux"><h2>A Linux of your own</h2><p>The labs build small networks inside it and remove them again. Your real network is not touched. Choose the way that fits your computer.</p>
        <h3>Windows 10 and 11: WSL 2</h3><ol>
          <li>Open PowerShell as administrator and install Ubuntu. Restart when Windows asks for it.<Cmd>wsl --install -d Ubuntu-24.04</Cmd></li>
          <li>Ubuntu opens and asks for a new user name and password. While you type the password, nothing appears. That is normal.</li>
          <li>Check in PowerShell that it is version 2. With version 1, the labs do not work.<Cmd>wsl -l -v</Cmd></li>
        </ol><p className="muted small">If the installation stops with a message about virtualisation, switch it on in the BIOS or UEFI of your computer. <Out to="https://learn.microsoft.com/windows/wsl/install">Guide from Microsoft</Out></p>
        <h3>macOS: a virtual machine with Multipass</h3><ol>
          <li>Install Multipass. It comes from the makers of Ubuntu and is free. <Out to="https://canonical.com/multipass/install">Download page</Out></li>
          <li>Create a machine and open its command line:<Cmd>{'multipass launch 24.04 --name netlab\nmultipass shell netlab'}</Cmd></li>
        </ol>
        <h3>Any computer: VirtualBox</h3><p>If the ways above fail, create a virtual machine in VirtualBox with the installation image of Ubuntu 24.04. Give it 2 processors, 4 GB of memory and 25 GB of disk, and leave the network on NAT. <Out to="https://www.virtualbox.org/wiki/Downloads">VirtualBox</Out> · <Out to="https://ubuntu.com/download/desktop">Ubuntu</Out></p>
        <h3>Test</h3><p>Type this in Ubuntu. It builds a room, looks into it and removes it again. If one line with the adapter lo appears and no error, all five Linux labs can begin.</p>
        <Cmd>{'sudo ip netns add test\nsudo ip -n test link\nsudo ip netns del test'}</Cmd>
      </section>

      <section id="docker"><h2>Docker</h2><ol>
        <li>Install Docker Desktop and start it. On Windows it uses WSL 2, so do that part first. <Out to="https://docs.docker.com/get-started/get-docker/">Download page</Out></li>
        <li>Test: this must end with “Hello from Docker!”.<Cmd>docker run --rm hello-world</Cmd></li>
        <li>On Windows, type the commands of the Docker labs in PowerShell, not in the old command prompt.</li>
      </ol><p className="muted small">The labs name the exact version of every image, so that you get the same program as we did when we tested it.</p></section>

      <section id="packettracer"><h2>Packet Tracer</h2><ol>
        <li>Create a free account at Cisco Networking Academy, download the program there and sign in with the account. <Out to="https://www.netacad.com/cisco-packet-tracer">Cisco Networking Academy</Out></li>
        <li>Test: place two PCs, connect them with a crossover cable, give them two addresses of one network and ping.</li>
        <li>Save after every lab. In the CLI, right-click or use the buttons Copy and Paste to take the output with you.</li>
      </ol><p className="muted small">We cannot offer finished Packet Tracer files. Instead, every Packet Tracer lab shows addresses and a configuration for comparison.</p></section>

      <section id="messages"><h2>Common error messages</h2><div className="table-wrap" tabIndex={0}><table className="data"><thead><tr><th>Message</th><th>What it means</th><th>What to do</th></tr></thead><tbody>{MESSAGES.map(([m, why, what]) => <tr key={m}><td translate="no"><code>{m}</code></td><td>{why}</td><td>{what}</td></tr>)}</tbody></table></div></section>

      <section id="cleanup"><h2>Clean up</h2><ol>
        <li>Each lab removes what it has built in its last step. To see whether something is left:<Cmd>{'docker ps -a\nsudo ip netns'}</Cmd></li>
        <li>To remove the whole Linux when you no longer need it. Everything you have saved in it is lost. Windows first, then Multipass:<Cmd>{'wsl --unregister Ubuntu-24.04\nmultipass delete --purge netlab'}</Cmd></li>
      </ol></section>
      <p><Link className="btn primary" to="/labs">To the labs</Link></p>
    </div>
  )
}
