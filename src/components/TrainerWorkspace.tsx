import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

type Customer = {
  email: string
  name?: string
  active: boolean
  pending?: boolean
  coachingGoal?: string
  programmes: { planId: string; name: string }[]
}

async function request(body?: object): Promise<{ customers: Customer[]; invitation?: string }> {
  const response = await fetch('/api/trainer', body ? {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  } : { cache: 'no-store' })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error)
  return result
}

export function TrainerWorkspace() {
  const [customers, setCustomers] = useState<Customer[]>()
  const [selected, setSelected] = useState('')
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [invitation, setInvitation] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    request().then(result => { if (active) setCustomers(result.customers) })
      .catch(reason => { if (active) setError(reason.message) })
    return () => { active = false }
  }, [])

  async function change(body: object, message: string) {
    setBusy(true)
    setNotice('')
    setError('')
    setInvitation('')
    try {
      const result = await request(body)
      if (result.invitation) setInvitation(location.origin + location.pathname + '#/accept-invite/' + result.invitation)
      setNotice(message)
      setCustomers((await request()).customers)
      return true
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The change could not be saved.')
      return false
    } finally {
      setBusy(false)
    }
  }

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = Object.fromEntries(new FormData(form))
    if (await change({ ...fields, action: 'invite' }, 'Invitation ready to share.')) form.reset()
  }

  const customer = customers?.find(item => item.email === selected)
  const visible = customers?.filter(item => (item.email + ' ' + (item.name ?? '')).toLowerCase().includes(query.trim().toLowerCase()))

  return <div className="admin-management">
    {error && <p role="alert" className="pilot-alert">{error}</p>}
    {notice && <p role="status">{notice}</p>}
    {invitation && <section className="sheet">
      <h2>Share customer invitation</h2>
      <p>This link can be used once within 48 hours. Share it privately with your customer.</p>
      <label className="admin-invite-link">Invitation link<input readOnly value={invitation} onFocus={event => event.currentTarget.select()}/></label>
      <button type="button" className="action" onClick={async () => {
        try { await navigator.clipboard.writeText(invitation); setNotice('Invitation link copied.') }
        catch { setNotice('Select the invitation link and copy it manually.') }
      }}>Copy link</button>
      <button type="button" className="alternative" onClick={() => setInvitation('')}>Hide link</button>
    </section>}
    {customers ? <>
      <section className="sheet">
        <h2>My customers</h2>
        {customers.length ? <>
          <label className="admin-field">Search customers<input type="search" value={query} onChange={event => setQuery(event.target.value)}/></label>
          <ul className="admin-account-list">{visible?.map(item => <li key={item.email}>
            <button type="button" aria-pressed={item.email === selected} onClick={() => setSelected(item.email)}>
              <strong>{item.name || item.email}</strong>
              {item.name && <span>{item.email}</span>}
              <span>{item.pending ? 'Invitation pending' : item.active ? 'Active' : 'Inactive'}</span>
            </button>
          </li>)}</ul>
          {!visible?.length && <p>No customers match your search.</p>}
        </> : <p>Customers you invite or are assigned to you will appear here.</p>}
        {customer && <section className="admin-account-detail" key={customer.email}>
          <h3>{customer.email}</h3>
          <form className="pilot-form" onSubmit={event => {
            event.preventDefault()
            const fields = Object.fromEntries(new FormData(event.currentTarget))
            void change({ ...fields, email: customer.email, action: 'update-customer' }, 'Customer profile saved.')
          }}>
            <label>Display name<input name="name" defaultValue={customer.name} maxLength={100} required/></label>
            <label>Training goal<input name="coachingGoal" defaultValue={customer.coachingGoal} maxLength={240}/></label>
            <button className="action" disabled={busy}>Save profile</button>
          </form>
          {customer.pending && <button type="button" className="alternative" disabled={busy} onClick={() => void change({
            action: 'renew-invite', email: customer.email,
          }, 'New invitation ready to share. The previous link is invalid.')}>Renew invitation</button>}
          <div>
            <h3>Published programmes</h3>
            {customer.programmes.length ? <ul>{customer.programmes.map(item => <li key={item.planId}>{item.name}</li>)}</ul>
              : <p>No published programmes assigned yet.</p>}
          </div>
        </section>}
      </section>
      <section className="sheet">
        <h2>Invite a customer</h2>
        <form className="pilot-form" onSubmit={invite}>
          <label>Display name<input name="name" maxLength={100} required/></label>
          <label>Email<input name="email" type="email" maxLength={254} required/></label>
          <button className="action" disabled={busy}>Create invitation</button>
        </form>
      </section>
    </> : !error && <p role="status">Loading customers…</p>}
  </div>
}
