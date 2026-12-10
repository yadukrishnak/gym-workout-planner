import { useState } from 'react'
import { EXERCISE_BY_ID } from '../data/exercises'
import { hostedDemos } from '../data/hostedDemos'
import { dose } from '../data/exercisePlanning'
import type { WorkoutWorkspace } from '../data/assignedWorkouts'
import { dayName, scheduledVersion, shiftDate } from '../lib/workoutReports'
import { exerciseName } from './AssignedPlanEditor'
import { ExerciseAnimation } from './ExerciseAnimation'

export function WorkoutSpotlight({ data, today, onOpen }: { data: WorkoutWorkspace; today: string; onOpen: (date: string) => void }) {
  const next = Array.from({ length: 15 }, (_, index) => shiftDate(today, index))
    .map(date => ({ date, plan: scheduledVersion(data.versions, date) }))
    .find(item => item.plan && !data.sessions.some(record => record.date === item.date && record.complete))
  const day = next?.plan?.program.days.find(item => item.weekday === dayName(next.date))
  const [selected, setSelected] = useState(0)
  const index = selected < (day?.blocks.length ?? 0) ? selected : 0
  const first = day?.blocks[index]
  const custom = next?.plan?.program.customExercises ?? []
  const customVideo = custom.find(item => item.id === first?.exerciseId)?.videoId
  const name = first ? exerciseName(first.exerciseId, custom) : ''
  const hasPublicDemo = Boolean(first && EXERCISE_BY_ID[first.exerciseId])
  const plan = data.programmes.find(plan => !plan.endDate || plan.endDate >= today)
  return <section className={'workout-spotlight' + (first ? ' has-demo' : '')}>
    <div className="spotlight-content">
      <p className="spotlight-date">{next ? (next.date === today ? 'Today' : dayName(next.date)) + ' · ' +
        new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(next.date)) : 'Upcoming workouts'}</p>
      <h2>{day?.title ?? 'No workout scheduled'}</h2>
      {day ? <p>{day.blocks.length} exercises · {day.estMinutes} min{plan ? ' · ' + plan.program.name : ''}</p> :
        <p>{plan ? 'Check the schedule for your next training day.' : 'Your coach can assign a programme when you’re ready.'}</p>}
      <button type="button" className="action" onClick={() => onOpen(next?.date ?? today)}>{day ? 'Open workout' : 'Open schedule'}</button>
      {plan && <a href="#/plans">All assigned programmes</a>}
    </div>
    {first && <div className="spotlight-visual">
      <div className="spotlight-demo" key={first.exerciseId}>
        {hasPublicDemo ? <ExerciseAnimation exerciseId={first.exerciseId} name={name} showPlayer={Boolean(hostedDemos[first.exerciseId])}/> :
          customVideo ? <iframe className="assigned-video" title={name + ' demonstration'} src={'https://www.youtube-nocookie.com/embed/' + customVideo} allowFullScreen loading="lazy"/> :
          <div className="spotlight-prescription">
            <p>{dose(first)}</p>
            <div className="prescription-marks" aria-hidden="true">{Array.from({length:first.sets},(_,i)=><span key={i}/>)}</div>
            <p>Rest {first.rest} between sets</p>
          </div>}
      </div>
      <div className="spotlight-caption">
        <div><strong>{name}</strong><span>{dose(first)}</span></div>
        {day && day.blocks.length > 1 && <button type="button" onClick={() => setSelected((index + 1) % day.blocks.length)}>Next exercise</button>}
      </div>
    </div>}
  </section>
}
