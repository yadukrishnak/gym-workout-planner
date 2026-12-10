import { useEffect, useRef, useState } from 'react'
import { Dashboard } from './components/Dashboard'
import { ExerciseLibrary, ExerciseDetails } from './components/ExerciseLibrary'
import { GuideView } from './components/GuideView'
import { AcceptInvitation, InvitationAccepted } from './components/AcceptInvitation'
import { PilotAccess } from './components/PilotAccess'
import { confirmPlanNavigation } from './lib/planDraftGuard'
import { PrivatePlans } from './components/PrivatePlans'
import { ProgramView } from './components/ProgramView'
import { Overview, Calendar, Settings } from './components/TrainingWorkspace'
import { readPreferences, type Preferences } from './lib/preferences'
import { usePlanner } from './lib/planner'
import { RoutineEditor } from './components/RoutineEditor'
import { SessionHistory, WorkoutView } from './components/Workouts'
import { PROGRAMS } from './data/programs'
import { EXERCISE_BY_ID } from './data/exercises'
import { loadLogs, saveLogs } from './lib/storage'
import './workspace.css'
import './planner.css'
import './roleDashboard.css'

const nav = [
  ['','Overview','M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'],
  ['programmes','Programmes','M4 5h16v15H4z M4 10h16 M8 14h7'],
  ['schedule','Schedule','M3 6h18v15H3z M7 3v6 M17 3v6 M3 11h18'],
  ['library','Exercise library','M3 9v6 M6 6v12 M6 12h12 M18 6v12 M21 9v6'],
  ['progress','Progress','M3 3v18h18 M7 15l4-5 4 2 5-7'],
  ['guide','Training guide','M12 6Q7 3 3 5v14q4-2 9 1 5-3 9-1V5q-4-2-9 1z M12 6v14'],
  ['settings','Profile & settings','M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-2a8 7 0 0 1 16 0v2z'],
]
function currentPath() { return window.location.hash.replace(/^#\/?/,'') }

export default function App() {
  const [path,setPath] = useState(currentPath)
  const currentRoute = useRef(path)
  const [menu,setMenu] = useState(false)
  const [prefs,setPrefs] = useState(readPreferences)
  const [store,setStore] = useState(loadLogs)
  const [storageOk,setStorageOk] = useState(true)
  useEffect(()=>{
    const change = () => {
      const next = currentPath()
      if (next === currentRoute.current) return
      if (!confirmPlanNavigation()) {
        window.history.replaceState(window.history.state, '', '#/' + currentRoute.current)
        return
      }
      currentRoute.current = next
      setPath(next)
      setMenu(false)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange',change)
    return ()=>window.removeEventListener('hashchange',change)
  },[])
  function savePrefs(next:Preferences) {
    setPrefs(next)
    try {localStorage.setItem('training-preferences',JSON.stringify(next));return true} catch {return false}
  }
  const {routines,workouts}=usePlanner()
  const programmes=[...PROGRAMS,...routines]
  const [route,id,day,date] = path.split('?')[0].split('/')
  const active = route==='exercise'?'library':['program','builder','routines'].includes(route)?'programmes':route==='workout'?'progress':['yadu','plans'].includes(route)?'settings':route
  const label = route==='admin-workspace' ? 'Staff dashboard' : route==='customer-workspace' ? 'Customer dashboard' : nav.find(([key])=>key===active)?.[1] ?? 'Overview'
  const program = programmes.find(p=>p.id===prefs.programId) ?? PROGRAMS[0]
  const selected = programmes.find(p=>p.id===id)
  const workout=workouts.find(w=>w.id===id)
  const exercise = Object.hasOwn(EXERCISE_BY_ID,id) ? EXERCISE_BY_ID[id] : undefined
  const viewProps = {store,onChange:(next:typeof store)=>{setStore(next);setStorageOk(saveLogs(next))},storageOk,onBack:()=>{window.location.hash='/programmes'}}
  return <div className="studio"><a className="skip" href="#main-content" onClick={e=>{e.preventDefault();document.getElementById('main-content')?.focus()}}>Skip to content</a>
    <aside className={'rail'+(menu?' expanded':'')}><div className="brand-row"><a href="#/" className="brand" onClick={()=>setMenu(false)}><span className="mark" aria-hidden="true">Ⅲ</span> Formline Global</a><button className="menu-toggle" aria-expanded={menu} aria-controls="navigation" onClick={()=>setMenu(!menu)}>{menu?'Close ✕':'Menu ☰'}</button></div>
      <nav id="navigation" aria-label="Main navigation">{nav.map(([key,title,icon])=><a key={key} href={'#/'+key} onClick={()=>setMenu(false)} aria-current={active===key?'page':undefined}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon}/></svg>{title}</a>)}</nav>
      <div className="pilot-links"><a href="#/admin-login">Admin Login</a><a href="#/customer-login">User Login</a><a href="#/plans">Personal programmes</a></div>
      <div className="rail-foot"><i/> Local workspace</div>
    </aside>
    <div className="stage"><header className="topbar"><span>Workspace <b>/</b> <strong>{label}</strong></span><a className="avatar" href="#/settings" aria-label="Profile settings">{prefs.name.trim().slice(0,1).toUpperCase()||'◎'}</a></header>
    <main id="main-content" tabIndex={-1} key={path}>
    {route==='accepted-invite' ? <InvitationAccepted/> :
     route==='accept-invite' && id ? <AcceptInvitation token={id}/> :
     route==='admin-login' || route==='admin-workspace' ? <PilotAccess area="admin" dashboard={route==='admin-workspace'}/> :
     route==='customer-login' || route==='customer-workspace' ? <PilotAccess area="customer" dashboard={route==='customer-workspace'}/> :
     route==='' ? <Overview prefs={prefs} program={program} store={store}/> :
     route==='programmes' ? <><section className="sheet routine-hub"><div><small>Routine planner</small><h2>My routines</h2><p>Build your own week or customise a programme below.</p></div><a className="action" href="#/builder">Create routine ↗</a>{routines.map(p=><div className="routine-item" key={p.id}><a href={'#/program/'+p.id}>{p.name} →</a><a href={'#/builder/'+p.id}>Edit routine</a></div>)}</section><Dashboard onOpen={id=>{window.location.hash='/program/'+id}}/></> :
     route==='builder' && (!id || selected) ? <RoutineEditor source={selected} editing={routines.some(p=>p.id===id)} onSaved={programId=>{savePrefs({...prefs,programId});window.location.hash='/program/'+programId}}/> :
     route==='workout' && workout ? <WorkoutView w={workout} legacy={store}/> :
     route==='program' && selected ? <><a className="edit-plan" href={'#/builder/'+id}>{routines.some(p=>p.id===id)?'Edit routine':'Customise programme'} →</a><ProgramView program={selected} initialDay={day} initialDate={date} {...viewProps}/></> :
     route==='schedule' ? <Calendar program={program} monday={prefs.monday}/> :
     route==='library' ? <ExerciseLibrary/> : route==='exercise' && exercise ? <ExerciseDetails ex={exercise}/> :
     route==='progress' ? <SessionHistory legacy={store}/> : route==='settings' ? <Settings programmes={programmes} prefs={{...prefs,programId:program.id}} save={savePrefs}/> :
     route==='guide' ? <GuideView/> : (route==='plans' || route==='yadu') ? <PrivatePlans planId={route==='plans' ? id : undefined} {...viewProps}/> :
     <section className="sheet"><h1>Page unavailable</h1><a href="#/">Return to overview →</a></section>}
    </main><footer>Formline Global <span>Workout Planner · General training information</span></footer></div></div>
}
