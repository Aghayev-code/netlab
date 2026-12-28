import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { User } from '../../../shared/api.ts'
import { api, type ApiFailure } from '../api.ts'
import { Logo, useSession } from '../App.tsx'
import { LangSwitch, useTitle } from '../ui/common.tsx'

export function Auth({ mode, done }: { mode: 'signin' | 'signup'; done: (u: User) => void }) {
  const up = mode === 'signup', [f, setF] = useState({ name: '', email: '', password: '' }), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  useTitle(up ? 'Create account' : 'Sign in')
  const go = async (e: FormEvent) => { e.preventDefault(); setBusy(true); setErr(''); try { done(await api.post<User>(up ? '/api/auth/signup' : '/api/auth/login', up ? f : { email: f.email, password: f.password })) } catch (x) { setErr((x as ApiFailure).message); setBusy(false) } }
  const inp = (k: keyof typeof f, label: string, type: string, auto: string, extra = {}) => <label>{label}<input type={type} value={f[k]} autoComplete={auto} required maxLength={200} onChange={(e) => setF({ ...f, [k]: e.target.value })} {...extra} /></label>
  return (
    <main className="auth">
      <section><div className="auth-top"><Logo /><LangSwitch /></div><h1>{up ? 'Create your account' : 'Sign in'}</h1><p className="muted">{up ? 'Your progress, answers and lab configurations are stored with this account. The administrator of this site can see your progress and results.' : 'Continue your networking course where you left off.'}</p>
        <form onSubmit={go}>{up && inp('name', 'Name', 'text', 'name', { maxLength: 80 })}{inp('email', 'Email', 'email', 'email')}{inp('password', up ? 'Password (at least 10 characters)' : 'Password', 'password', up ? 'new-password' : 'current-password', up ? { minLength: 10 } : {})}
          {err && <p className="err" role="alert">{err}</p>}<button className="btn primary big" disabled={busy}>{up ? 'Create account' : 'Sign in'}</button></form>
        <p>{up ? <>Already have an account? <Link to="/signin">Sign in</Link></> : <>New here? <Link to="/signup">Create an account</Link></>}</p>
      </section>
    </main>
  )
}
export function Account() {
  const { user, setUser } = useSession(), [name, setName] = useState(user.name), [pw, setPw] = useState({ current: '', next: '' }), [del, setDel] = useState(''), [msg, setMsg] = useState<{ on: string; ok: boolean; text: string } | null>(null)
  useTitle('Account')
  const run = (on: string, f: () => Promise<string>) => async (e: FormEvent) => { e.preventDefault(); try { setMsg({ on, ok: true, text: await f() }) } catch (x) { setMsg({ on, ok: false, text: (x as ApiFailure).message }) } }
  const note = (on: string) => msg?.on === on && <p className={msg.ok ? 'good' : 'err'} role="status">{msg.text}</p>
  return (
    <div className="page narrow"><header className="page-head"><h1>Account</h1><p className="muted">{user.email}</p></header>
      <form className="panel" onSubmit={run('name', async () => { setUser(await api.post<User>('/api/me/name', { name })); return 'Name saved.' })}><h2>Name</h2><label>Your name<input value={name} required maxLength={80} autoComplete="name" onChange={(e) => setName(e.target.value)} /></label>{note('name')}<button className="btn">Save name</button></form>
      <form className="panel" onSubmit={run('pw', async () => { await api.post('/api/me/password', pw); setPw({ current: '', next: '' }); return 'Password changed. Other devices were signed out.' })}><h2>Password</h2><label>Current password<input type="password" required value={pw.current} autoComplete="current-password" onChange={(e) => setPw({ ...pw, current: e.target.value })} /></label><label>New password (at least 10 characters)<input type="password" required minLength={10} maxLength={200} value={pw.next} autoComplete="new-password" onChange={(e) => setPw({ ...pw, next: e.target.value })} /></label>{note('pw')}<button className="btn">Change password</button></form>
      <div className="panel"><h2>Language</h2><p className="muted">Your progress is the same in every language.</p><LangSwitch /></div>
      <div className="panel"><h2>Session</h2><button className="btn" onClick={async () => { try { await api.post('/api/auth/logout'); setUser(null) } catch (x) { setMsg({ on: 'out', ok: false, text: (x as ApiFailure).message }) } }}>Sign out</button>{note('out')}</div>
      <form className="panel" onSubmit={run('del', async () => { await api.post('/api/me/delete', { password: del }); setUser(null); return '' })}><h2>Delete account</h2><p>This deletes your account, progress, results and saved labs. It cannot be undone.</p><label>Confirm with your password<input type="password" required value={del} autoComplete="current-password" onChange={(e) => setDel(e.target.value)} /></label>{note('del')}<button className="btn danger">Delete account</button></form>
    </div>
  )
}
