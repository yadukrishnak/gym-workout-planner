import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { confirmPlanNavigation } from '../lib/planDraftGuard'
import type { WorkoutWorkspace } from '../data/assignedWorkouts'
import { CoachWeek } from './CoachWeek'
import { TrainerWorkoutPlans } from './TrainerWorkoutPlans'

type Customer = {
  email: string
  name?: string
  active: boolean
  pending?: boolean
  coachingGoal?: string
  phone?: string
  age?: number
  heightCm?: number
  currentWeightKg?: number
  fitnessLevel?: string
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
  const [filter,setFilter]=useState('all')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [invitation, setInvitation] = useState('')
  const [busy, setBusy] = useState(false)
  const [revision, setRevision] = useState(0)
  const [overview, setOverview] = useState<WorkoutWorkspace>()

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
      setRevision(value => value + 1)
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
    const fields = profileFields(form)
    if (await change({ ...fields, action: 'invite' }, 'Invitation ready to share.')) form.reset()
  }

  const customer = customers?.find(item => item.email === selected)
  const visible = customers?.filter(item => (filter==='all'||filter===(item.pending?'pending':item.active?'active':'inactive')) && (item.email + ' ' + (item.name ?? '')).toLowerCase().includes(query.trim().toLowerCase()))

  return <div className="admin-management coach-dashboard">
    {overview && <CoachWeek data={overview}/>}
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
      <section id="trainer-customers" className="sheet dashboard-section">
        <h2>My customers</h2>
        {customers.length ? <>
          <label className="admin-field">Search customers<input type="search" value={query} onChange={event => setQuery(event.target.value)}/></label>
          <label className="admin-field">Status<select value={filter} onChange={event=>setFilter(event.target.value)}>
            <option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="pending">Invitation pending</option>
          </select></label>
          <ul className="admin-account-list">{visible?.map(item => <li key={item.email}>
            <button type="button" aria-pressed={item.email === selected} onClick={() => { if (item.email !== selected && confirmPlanNavigation()) setSelected(item.email) }}>
              <strong>{item.name || item.email}</strong>
              {item.name && <span>{item.email}</span>}
              <span>{item.pending ? 'Invitation pending' : item.active ? 'Active' : 'Inactive'}</span>
            </button>
          </li>)}</ul>
          {!visible?.length && <p>No customers match your search.</p>}
        </> : <p>Customers you invite or are assigned to you will appear here.</p>}
        {customer && <section className="admin-account-detail dashboard-reveal" key={customer.email}>
          <h3>{customer.email}</h3>
          <form className="pilot-form" onSubmit={event => {
            event.preventDefault()
            const fields = profileFields(event.currentTarget)
            void change({ ...fields, email: customer.email, action: 'update-customer' }, 'Customer profile saved.')
          }}>
            <CustomerFields customer={customer}/>
            <button className="action" disabled={busy}>Save profile</button>
          </form>
          {customer.pending && <button type="button" className="alternative" disabled={busy} onClick={() => void change({
            action: 'renew-invite', email: customer.email,
          }, 'New invitation ready to share. The previous link is invalid.')}>Renew invitation</button>}
          {!customer.pending && <button type="button" className="alternative" disabled={busy} onClick={()=>{
            if(customer.active&&!window.confirm('Deactivate this customer and sign them out?'))return
            void change({action:'set-customer-status',email:customer.email,active:!customer.active},'Customer status saved.')
          }}>{customer.active?'Deactivate customer':'Reactivate customer'}</button>}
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
          <CustomerFields/>
          <label>Email<input name="email" type="email" maxLength={254} required/></label>
          <button className="action" disabled={busy}>Create invitation</button>
        </form>
      </section>
      <TrainerWorkoutPlans key={selected} profile={selected} rosterRevision={revision} onOverview={setOverview}/>
    </> : !error && <p role="status">Loading customers…</p>}
  </div>
}

function profileFields(form: HTMLFormElement) {
  const raw=Object.fromEntries(new FormData(form))
  const {age,heightCm,currentWeightKg,...strings}=raw
  const number=(value:FormDataEntryValue)=>value===''?null:Number(value)
  return {...strings,age:number(age),heightCm:number(heightCm),currentWeightKg:number(currentWeightKg)}
}

function CustomerFields({customer}:{customer?:Customer}) {
  return <div className="field-grid">
    <label>Full name<input name="name" defaultValue={customer?.name} maxLength={100} required/></label>
    <label>Fitness goal<input name="coachingGoal" defaultValue={customer?.coachingGoal} maxLength={240}/></label>
    <label>Fitness level<select name="fitnessLevel" defaultValue={customer?.fitnessLevel??''}>
      <option value="">Choose a level</option><option value="beginner">Beginner</option>
      <option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
    </select></label>
    <label>Phone<input name="phone" type="tel" maxLength={32} defaultValue={customer?.phone}/></label>
    <label>Age<input name="age" type="number" min={1} max={125} defaultValue={customer?.age}/></label>
    <label>Height (cm)<input name="heightCm" type="number" min={30} max={290} step="any" defaultValue={customer?.heightCm}/></label>
    <label>Current weight (kg)<input name="currentWeightKg" type="number" min={1} max={700} step="any" defaultValue={customer?.currentWeightKg}/></label>
  </div>
}
