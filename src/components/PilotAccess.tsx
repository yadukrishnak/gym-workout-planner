import { lazy, Suspense, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { confirmPlanNavigation, clearPlanDraftGuard } from '../lib/planDraftGuard'
import { AdminManagement } from './AdminManagement'
import { PageTitle } from './TrainingWorkspace'

const TrainerWorkspace = lazy(() => import('./TrainerWorkspace').then(module => ({ default: module.TrainerWorkspace })))
const CustomerWorkoutDashboard = lazy(() => import('./CustomerWorkoutDashboard').then(module => ({ default: module.CustomerWorkoutDashboard })))

type Area = 'admin' | 'customer'
type User = { email: string; role: 'admin' | 'trainer' | 'customer' }
const workspace = { admin: 'Super Admin Dashboard', trainer: 'Trainer Dashboard', customer: 'Customer Dashboard' }
const roles = { admin: 'Super Admin', trainer: 'Independent Trainer', customer: 'Customer' }
const scope = {
  admin: 'Manage accounts, trainer assignments and programme visibility.',
  trainer: 'Manage the customers assigned to your workspace.',
  customer: 'View the programmes assigned to your account.',
}

async function request(body?: object, area?: Area) {
  const response = await fetch('/api/auth' + (area ? '?area=' + area : ''), body ? {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  } : undefined)
  const result = await response.json()
  if (!response.ok) throw new Error(result.error)
  return result.user as User | null
}

export function PilotAccess({ area, dashboard }: { area: Area; dashboard: boolean }) {
  const [user, setUser] = useState<User | null>(null)
  const [busy, setBusy] = useState(dashboard)
  const [message, setMessage] = useState('')
  const loginTitle = area === 'admin' ? 'Admin Login' : 'User Login'
  const loginPath = '#/' + area + '-login'
  useEffect(() => {
    if (!dashboard) return
    let active = true
    request(undefined, area).then(result => { if (active) setUser(result) }).catch(error => {
      if (active) setMessage(error instanceof Error ? error.message : 'Workspace unavailable.')
    }).finally(() => { if (active) setBusy(false) })
    return () => { active = false }
  }, [area, dashboard])

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setBusy(true)
    setMessage('')
    try {
      await request({ action: 'login', area, email: data.get('email'), password: data.get('password') })
      const destination = new URLSearchParams(window.location.hash.split('?')[1]).get('next')
      window.location.hash = area === 'customer' && destination && /^\/plans(?:\/[a-z0-9-]+)?$/.test(destination)
        ? destination : '/' + area + '-workspace'
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Sign-in unavailable.')
    } finally {
      setBusy(false)
    }
  }

  async function signOut() {
    if (!confirmPlanNavigation()) return
    setBusy(true)
    setMessage('')
    try {
      await request({ action: 'logout' })
      clearPlanDraftGuard()
      window.location.hash = loginPath.slice(1)
    } catch {
      setMessage('Sign-out failed. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (dashboard && user && user.role !== 'admin') {
    const trainer = user.role === 'trainer'
    const links = trainer
      ? [['Customers', 'trainer-customers'], ['Workout plans', 'trainer-plans'], ['Reports', 'trainer-reports']]
      : [['Schedule', 'customer-schedule'], ['Progress', 'customer-progress']]
    return <div className="role-workspace activity-dashboard" data-workspace={trainer ? "trainer" : "customer"}>
      <header className="role-masthead">
        <div>
          <h1>{workspace[user.role]}</h1>
          <p>{user.email}</p>
        </div>
        <button type="button" className="role-signout" onClick={signOut} disabled={busy}>Sign out</button>
      </header>
      {message && <p role="alert" className="pilot-alert">{message}</p>}
      <nav aria-label="Dashboard sections" className="role-jump">
        {links.map(([label, target]) => <button type="button" key={target} onClick={() => {
          const section = document.getElementById(target)
          section?.scrollIntoView()
          if (section) {
            section.tabIndex = -1
            section.focus({ preventScroll: true })
          }
        }}>{label}</button>)}
      </nav>
      <Suspense fallback={<p role="status">Loading dashboard…</p>}>
        {trainer ? <TrainerWorkspace/> : <CustomerWorkoutDashboard/>}
      </Suspense>
    </div>
  }

  return <div className={dashboard && user ? 'admin-workspace' : 'pilot-access'}>
    <PageTitle title={dashboard ? (user ? workspace[user.role] : 'Workspace access') : loginTitle}
      subtitle={dashboard ? '' : area === 'admin' ? 'For administrators and independent trainers.' : 'For registered customers.'}/>
    <section className="sheet">
      {message && <p role="alert" className="pilot-alert">{message}</p>}
      {dashboard ? user ? <>
        <small>{roles[user.role]}</small>
        <h2>{user.email}</h2>
        <p>{scope[user.role]}</p>
        <button className="action" onClick={signOut} disabled={busy}>Sign out</button>
      </> : busy ? <p role="status">Checking access…</p> : <a href={loginPath}>Go to {loginTitle}</a> :
        <form className="pilot-form" onSubmit={signIn}>
          <label>Email<input type="email" name="email" autoComplete="username" maxLength={254} required/></label>
          <label>Password<input type="password" name="password" autoComplete="current-password" required/></label>
          <button className="action" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          <a href={area === 'admin' ? '#/customer-login' : '#/admin-login'}>{area === 'admin' ? 'User Login' : 'Admin Login'}</a>
        </form>}
    </section>
    {dashboard && user?.role === 'admin' && <AdminManagement/>}
  </div>
}
