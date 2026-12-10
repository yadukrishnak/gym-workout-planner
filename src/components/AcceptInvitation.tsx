import { useState } from 'react'
import type { FormEvent } from 'react'
import { PageTitle } from './TrainingWorkspace'

export function AcceptInvitation({ token }: { token: string }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const password = fields.get('password')
    if (password !== fields.get('confirm')) {
      setError('Passwords do not match.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/auth', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'accept-invitation', invitation: token, password }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)
      window.location.replace('#/accepted-invite')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The invitation could not be accepted.')
    } finally {
      setBusy(false)
    }
  }

  return <div className="pilot-access">
    <PageTitle title="Accept invitation" subtitle="Set the password for your Formline account."/>
    <section className="sheet">
      {error && <p role="alert" className="pilot-alert">{error}</p>}
      <form className="pilot-form" onSubmit={submit}>
        <label>New password<input name="password" autoComplete="new-password" type="password" minLength={14} maxLength={128} required/></label>
        <label>Confirm password<input name="confirm" autoComplete="new-password" type="password" minLength={14} maxLength={128} required/></label>
        <button className="action" disabled={busy}>{busy ? 'Activating…' : 'Activate account'}</button>
      </form>
    </section>
  </div>
}

export function InvitationAccepted() {
  return <div className="pilot-access">
    <PageTitle title="Sign in to Formline" subtitle="Choose the login page for your account."/>
    <section className="sheet">
      <p><a href="#/admin-login">Trainer Login</a> · <a href="#/customer-login">User Login</a></p>
    </section>
  </div>
}
