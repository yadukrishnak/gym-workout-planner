import type { CSSProperties } from 'react'
import type { WorkoutWorkspace } from '../data/assignedWorkouts'
import { dayName, shiftDate, workoutReport } from '../lib/workoutReports'

export function CoachWeek({ data }: { data: WorkoutWorkspace }) {
  const week = workoutReport(data, 'week')
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = shiftDate(week.start, index)
    const counts = week.trends.find(([key]) => key === date)?.[1]
    return { date, scheduled: counts?.scheduled ?? 0, completed: counts?.completed ?? 0 }
  })
  const max = Math.max(1, ...days.map(day => day.scheduled))
  return <div className="coach-week">
    <div className="coach-week-heading">
      <div><h2>This week in training</h2><p>{week.finished} of {week.scheduled} scheduled workouts completed</p></div>
      <div className="coach-week-score"><strong>{week.scheduled ? Math.round(100 * week.finished / week.scheduled) + '%' : '—'}</strong><span>Completion</span></div>
    </div>
    <div className="coach-plot" role="img" aria-label={days.map(day => dayName(day.date) + ' ' + day.completed + ' completed of ' + day.scheduled + ' scheduled').join(', ')}>
      {days.map((day, index) => <div className="coach-day" key={day.date}
        style={{ '--bar-delay': index * 55 + 'ms' } as CSSProperties}>
        <div className="coach-plot-lane">
          {!!day.scheduled && <div className="coach-bar" style={{ '--bar-height': 100 * day.scheduled / max + '%' } as CSSProperties}>
            <div className="coach-bar-fill" style={{ height: 100 * day.completed / day.scheduled + '%' }}/>
          </div>}
        </div>
        <span>{dayName(day.date).slice(0,3)}</span>
      </div>)}
    </div>
    <div className="coach-legend"><span><i/> Scheduled</span><span><i/> Completed</span></div>
  </div>
}
