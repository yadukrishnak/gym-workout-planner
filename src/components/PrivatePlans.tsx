import { useEffect, useState } from 'react'
import { PageTitle } from './TrainingWorkspace'
import { ProgramView } from './ProgramView'
import type { AssignedProgram } from '../data/assignedWorkouts'
import type { LogStore, Program } from '../types'

type Summary = { planId: string; program: Pick<Program, 'name' | 'tagline'> }
type Plan = { program: AssignedProgram; notes?: { title: string; body: string }[] }
type State = { kind: 'loading' } | { kind: 'list'; plans: Summary[] } | { kind: 'detail'; plan: Plan }
  | { kind: 'error'; status: number; message: string }

interface Props {
  planId?: string
  store: LogStore
  onChange: (store: LogStore) => void
  storageOk: boolean
}

export function PrivatePlans({ planId, ...viewProps }: Props) {
  const [state, setState] = useState<State>({ kind: 'loading' })
  useEffect(() => {
    const controller = new AbortController()
    const query = planId ? '?id=' + encodeURIComponent(planId) : ''
    fetch('/api/plans' + query, { cache: 'no-store', signal: controller.signal }).then(async response => {
      const result = await response.json()
      if (controller.signal.aborted) return
      if (!response.ok) setState({ kind: 'error', status: response.status, message: result.error })
      else if (planId) setState({ kind: 'detail', plan: result.plan })
      else setState({ kind: 'list', plans: result.plans })
    }).catch(() => {
      if (!controller.signal.aborted) setState({ kind: 'error', status: 503, message: 'Personal programmes are temporarily unavailable.' })
    })
    return () => controller.abort()
  }, [planId])

  if (state.kind === 'detail') {
    return <>
      <ProgramView {...viewProps} program={state.plan.program} readOnly backLabel="Personal programmes"
        onBack={() => { window.location.hash = '/plans' }}/>
      <p className="mt-5"><a href="#/customer-workspace">Open your weekly schedule and log a workout →</a></p>
      {!!state.plan.notes?.length && <section className="sheet mt-5">
        <h2>Coaching notes</h2>
        {state.plan.notes.map((note, index) => <div key={index}><h3>{note.title}</h3><p>{note.body}</p></div>)}
      </section>}
    </>
  }
  const returnTo = '#/customer-login?next=' + encodeURIComponent(planId ? '/plans/' + planId : '/plans')
  return <>
    <PageTitle title="Personal programmes" subtitle="Workout plans assigned to your account."/>
    {state.kind === 'loading' && <p role="status">Loading programmes…</p>}
    {state.kind === 'error' && <section className="sheet">
      <p role="alert">{state.message}</p>
      {(state.status === 401 || state.status === 403) && <a href={returnTo}>Go to User Login →</a>}
      {state.status === 404 && <a href="#/plans">Back to personal programmes →</a>}
    </section>}
    {state.kind === 'list' && <section className="sheet">
      {state.plans.length ? <div className="history">{state.plans.map(({ planId, program }) => <div key={planId}>
        <a href={'#/plans/' + planId}>{program.name} →</a><p>{program.tagline}</p>
      </div>)}</div> : <p>No programmes have been assigned to this account yet.</p>}
      <p><a href="#/customer-workspace">Back to Customer Dashboard →</a></p>
    </section>}
  </>
}
