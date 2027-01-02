import { ChartNoAxesColumn, FlaskConical, LayoutDashboard, Map, ShieldCheck, User as UserIcon, Wrench } from 'lucide-react'
import { Component, createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import type { User } from '../../shared/api.ts'
import { api, whenSignedOut } from './api.ts'
import { Account, Auth } from './pages/Account.tsx'
import { Admin, AdminUserPage } from './pages/Admin.tsx'
import { Field } from './pages/Field.tsx'
import { Dashboard, Results } from './pages/Dashboard.tsx'
import { Labs, ModulePage, Path } from './pages/Path.tsx'
import { Stage } from './pages/Stage.tsx'
import { Prepare } from './pages/Prepare.tsx'
import { Tool, Tools } from './pages/Tools.tsx'
import { LangSwitch, Loading } from './ui/common.tsx'

const Session = createContext<{ user: User; setUser: (u: User | null) => void }>(null!)
export const useSession = () => useContext(Session)
const NAV = [['/', 'Dashboard', LayoutDashboard], ['/path', 'Learning path', Map], ['/labs', 'Labs', FlaskConical], ['/tools', 'Tools', Wrench], ['/results', 'Results', ChartNoAxesColumn], ['/account', 'Account', UserIcon]] as const
export const Logo = () => <span className="logo"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 23V9l16 14V9" /><circle cx="8" cy="23" r="3.4" /><circle cx="24" cy="9" r="3.4" /></svg>NETLAB</span>

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? <div className="panel failure" role="alert"><h2>This page stopped working</h2><p>Your saved progress is not affected.</p><button className="btn primary" onClick={() => location.reload()}>Reload the page</button></div> : this.props.children }
}
export function App() {
  const [user, setUser] = useState<User | null | undefined>(undefined), [down, setDown] = useState(false), loc = useLocation()
  const check = () => { setDown(false); api.get<{ user: User | null }>('/api/me').then((r) => setUser(r.user), () => setDown(true)) }
  useEffect(() => { whenSignedOut(() => setUser(null)); check() }, [])
  useEffect(() => { window.scrollTo(0, 0) }, [loc.pathname, loc.search])
  if (down) return <main className="center"><h1>NETLAB is not reachable</h1><p>Check your connection and try again.</p><button className="btn primary" onClick={check}>Try again</button></main>
  if (user === undefined) return <main className="center"><Loading /></main>
  if (!user) return <Routes><Route path="/signup" element={<Auth mode="signup" done={setUser} />} /><Route path="*" element={<Auth mode="signin" done={setUser} />} /></Routes>
  return (
    <Session.Provider value={{ user, setUser }}>
      <a className="skip" href="#main">Skip to content</a>
      <div className="shell">
        <aside className="side"><Link to="/" aria-label="NETLAB dashboard"><Logo /></Link>
          <nav aria-label="Main">{[...NAV, ...(user.admin ? [['/admin', 'Admin', ShieldCheck] as const] : [])].map(([to, label, I]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive || (to === '/path' && loc.pathname.startsWith('/learn')) || (to === '/labs' && (loc.pathname.startsWith('/field') || loc.pathname === '/prepare')) ? 'active' : '')}><I aria-hidden="true" /><span>{label}</span></NavLink>)}</nav><LangSwitch />
        </aside>
        <main id="main" tabIndex={-1}><Boundary key={loc.pathname}><Routes>
          <Route path="/" element={<Dashboard />} /><Route path="/path" element={<Path />} /><Route path="/path/:id" element={<ModulePage />} /><Route path="/learn/*" element={<Stage />} />
          <Route path="/labs" element={<Labs />} /><Route path="/field/*" element={<Field />} /><Route path="/prepare" element={<Prepare />} /><Route path="/tools" element={<Tools />} /><Route path="/tools/:id" element={<Tool />} /><Route path="/results" element={<Results />} /><Route path="/account" element={<Account />} />
          {user.admin && <><Route path="/admin" element={<Admin />} /><Route path="/admin/:id" element={<AdminUserPage />} /></>}
          <Route path="/signin" element={<Navigate to="/" replace />} /><Route path="/signup" element={<Navigate to="/" replace />} />
          <Route path="*" element={<div className="panel failure"><h1>Page not found</h1><p>This address does not exist.</p><Link className="btn primary" to="/">Go to the dashboard</Link></div>} />
        </Routes></Boundary></main>
      </div>
    </Session.Provider>
  )
}
