import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

type Role = 'admin' | 'trainer' | 'customer'
type Account = { email: string; name?: string; role: Role; active: boolean; pending?: boolean; trainerEmail?: string }
type Programme = { planId: string; customerEmail: string; status: 'published' | 'draft'; program: { name: string } }
type AuditEvent = { actor: string; target: string; action: string; at: string; trainerEmail?: string | null; status?: string; active?: boolean }
type Overview = { accounts: Account[]; programmes: Programme[]; events: AuditEvent[] }

const roleLabels = { admin: 'Super Admin', trainer: 'Trainer', customer: 'Customer' }
const actionLabels: Record<string, string> = {
  invite: 'Created invitation', 'renew-invite': 'Renewed invitation', 'invitation-accepted': 'Accepted invitation',
  'update-customer': 'Updated customer profile', 'set-customer-status': 'Changed customer status', rename: 'Updated name', 'set-status': 'Changed account status', 'assign-trainer': 'Changed trainer',
  'set-plan-status': 'Changed programme visibility',
}

async function manage(body?: object): Promise<Overview & { invitation?: string }> {
  const response = await fetch('/api/admin', body ? {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  } : { cache: 'no-store' })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error)
  return result
}

export function AdminManagement() {
  const [data, setData] = useState<Overview>()
  const [selected, setSelected] = useState('')
  const [search, setSearch] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [invite, setInvite] = useState('')

  useEffect(() => {
    let active = true
    manage().then(result => { if (active) setData(result) })
      .catch(reason => { if (active) setError(reason.message) })
    return () => { active = false }
  }, [])

  async function change(body: object, success: string) {
    setBusy(true)
    setNotice('')
    setError('')
    setInvite('')
    try {
      const result = await manage(body)
      if (result.invitation) setInvite(location.origin + location.pathname + '#/accept-invite/' + result.invitation)
      setNotice(success)
      setData(await manage())
      return true
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The change could not be saved.')
      return false
    } finally {
      setBusy(false)
    }
  }

  async function inviteAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = Object.fromEntries(new FormData(form))
    if (await change({ ...fields, action: 'invite' }, 'Invitation created. Copy the link to share it.')) form.reset()
  }

  const account = data?.accounts.find(item => item.email === selected)
  const customerEmails = new Set(data?.accounts.filter(item => item.role === 'customer').map(item => item.email))
  const trainers = data?.accounts.filter(item => item.role === 'trainer' && item.active) ?? []
  const matches = data?.accounts.filter(item =>
    (item.email + ' ' + (item.name ?? '') + ' ' + item.role).toLowerCase().includes(search.trim().toLowerCase()))

  return <div className="admin-management">
    {error && <p role="alert" className="pilot-alert">{error}</p>}
    {notice && <p role="status">{notice}</p>}
    {invite && <section className="sheet">
      <h2>Share invitation</h2>
      <p>This link can be used once within 48 hours. Share it privately with the account owner.</p>
      <label className="admin-invite-link">Invitation link<input readOnly value={invite} onFocus={event => event.currentTarget.select()}/></label>
      <button type="button" className="action" onClick={async () => {
        try { await navigator.clipboard.writeText(invite); setNotice('Invitation link copied.') }
        catch { setNotice('Select the invitation link and copy it manually.') }
      }}>Copy link</button>
      <button type="button" className="alternative" onClick={() => setInvite('')}>Hide link</button>
    </section>}
    {data ? <>
      <section className="sheet">
        <h2>Accounts</h2>
        <p>{data.accounts.filter(item => item.role === 'customer').length} customers · {data.accounts.filter(item => item.role === 'trainer').length} trainers</p>
        <label className="admin-field">Search accounts<input type="search" value={search} onChange={event => setSearch(event.target.value)}/></label>
        <ul className="admin-account-list">{matches?.map(item => <li key={item.email}>
          <button type="button" aria-pressed={selected === item.email} onClick={() => setSelected(item.email)}>
            <strong>{item.name || item.email}</strong>
            {item.name && <span>{item.email}</span>}
            <span>{roleLabels[item.role]} · {item.pending ? 'Invitation pending' : item.active ? 'Active' : 'Inactive'}</span>
          </button>
        </li>)}</ul>
        {matches?.length === 0 && <p>No accounts match.</p>}
        {account && <section className="admin-account-detail" key={account.email}>
          <h3>{account.email}</h3>
          {account.role === 'admin' ? <p>Super Admin accounts are provisioned separately.</p> : <>
            <form onSubmit={event => {
              event.preventDefault()
              const name = new FormData(event.currentTarget).get('name')
              void change({ action: 'rename', email: account.email, name }, 'Account name saved.')
            }} className="pilot-form">
              <label>Display name<input name="name" defaultValue={account.name} maxLength={100} required/></label>
              <button className="action" disabled={busy}>Save name</button>
            </form>
            {account.role === 'customer' && <form key={account.trainerEmail ?? ''} className="pilot-form" onSubmit={event => {
              event.preventDefault()
              const trainerEmail = new FormData(event.currentTarget).get('trainer') || null
              void change({ action: 'assign-trainer', email: account.email, trainerEmail }, 'Trainer assignment saved.')
            }}>
              <label>Assigned trainer<select name="trainer" defaultValue={account.trainerEmail || ''}>
                <option value="">Unassigned</option>
                {trainers.map(trainer => <option key={trainer.email} value={trainer.email}>{trainer.name || trainer.email}</option>)}
              </select></label>
              <button className="action" disabled={busy}>Save assignment</button>
            </form>}
            {account.pending ? <button type="button" className="alternative" disabled={busy} onClick={() => void change(
              { action: 'renew-invite', email: account.email }, 'Invitation renewed. The previous link is invalid.',
            )}>Renew invitation</button> :
              <button type="button" className="alternative" disabled={busy} onClick={() => {
                if (account.active && !window.confirm('Deactivate this account and revoke its active sessions?')) return
                void change({ action: 'set-status', email: account.email, active: !account.active }, 'Account status saved.')
              }}>{account.active ? 'Deactivate account' : 'Reactivate account'}</button>}
          </>}
        </section>}
      </section>
      <section className="sheet">
        <h2>Invite a trainer or customer</h2>
        <form className="pilot-form" onSubmit={inviteAccount}>
          <label>Display name<input name="name" maxLength={100} required/></label>
          <label>Email<input name="email" type="email" maxLength={254} required/></label>
          <label>Role<select name="role"><option value="customer">Customer</option><option value="trainer">Trainer</option></select></label>
          <button className="action" disabled={busy}>Create invitation</button>
        </form>
      </section>
      <section className="sheet">
        <h2>Assigned programmes</h2>
        {data.programmes.length === 0 && <p>No customer programmes yet.</p>}
        <ul className="admin-records">{data.programmes.map(plan => <li key={plan.customerEmail + ':' + plan.planId}>
          <div><strong>{plan.program.name}</strong><p>{plan.customerEmail} · {plan.status === 'published' ? 'Published' : 'Draft'}</p></div>
          {customerEmails.has(plan.customerEmail) ? <button type="button" className="alternative" disabled={busy} onClick={() => void change({
            action: 'set-plan-status', email: plan.customerEmail, planId: plan.planId,
            status: plan.status === 'published' ? 'draft' : 'published',
          }, 'Programme visibility saved.')}>{plan.status === 'published' ? 'Unpublish' : 'Publish'}</button> : <span>Customer account unavailable</span>}
        </li>)}</ul>
      </section>
      <section className="sheet">
        <h2>Recent activity</h2>
        {data.events.length === 0 && <p>No changes recorded yet.</p>}
        <ol className="admin-records">{data.events.map((event, index) => <li key={event.at + ':' + index}>
          <div><strong>{actionLabels[event.action] ?? event.action}</strong><p>{event.actor} → {event.target}
            {event.trainerEmail !== undefined ? ' · ' + (event.trainerEmail || 'Unassigned') : ''}
            {event.status ? ' · ' + event.status : ''}
            {event.active !== undefined ? (event.active ? ' · Active' : ' · Inactive') : ''}
          </p></div>
          <time dateTime={event.at}>{new Date(event.at).toLocaleString()}</time>
        </li>)}</ol>
      </section>
    </> : !error && <p role="status">Loading management…</p>}
  </div>
}
