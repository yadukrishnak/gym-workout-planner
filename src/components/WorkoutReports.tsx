import { useState } from 'react'
import { workoutReport } from '../lib/workoutReports'
import type { WorkoutWorkspace } from '../data/assignedWorkouts'
import { exerciseName } from './AssignedPlanEditor'

export function WorkoutReports({ data, customer, sectionId }: {data:WorkoutWorkspace;customer?:string;sectionId?:string}) {
  const [period,setPeriod]=useState<'week'|'month'>('week')
  const report=workoutReport(data,period,customer)
  return <section id={sectionId} className="sheet dashboard-section">
    <div className="section-head"><h2>Workout progress</h2><label>Reporting period <select value={period} onChange={e=>setPeriod(e.target.value as 'week'|'month')}>
      <option value="week">This week</option><option value="month">This month</option></select></label></div>
    <p>{report.start} to {report.end}</p>
    <dl className="workout-metrics">
      {Object.entries({Scheduled:report.scheduled,Completed:report.finished,Pending:report.pending,Missed:report.missed,
        Completion:report.scheduled?Math.round(100*report.finished/report.scheduled)+'%':'—',
        'Active accounts':report.active,'Customers with logs':report.engagement,'Recorded volume':Math.round(report.volume*10)/10+' kg-reps'
      }).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
    <div className="field-grid">
      <div><h3>Upcoming workouts</h3>{report.upcoming.length ? <ul>{report.upcoming.slice(0,7).map(item=><li key={item.email+item.date}>
        {item.date} · {item.title}{!customer&&' · '+item.email}
      </li>)}</ul>:<p>No upcoming workouts in this period.</p>}</div>
      <div><h3>Most trained muscle groups</h3>{report.groups.length?<ul>{report.groups.slice(0,6).map(([group,sets])=><li key={group}>{group} · {sets} recorded sets</li>)}</ul>:<p>No sets recorded.</p>}</div>
      <div><h3>Exercise improvements</h3>{report.improvements.length?<ul>{report.improvements.slice(0,8).map((item,index)=><li key={item.exerciseId+index}>
        {item.name} · {item.first} → {item.latest} kg
      </li>)}</ul>:<p>Improvements appear after repeat sessions with increasing recorded weight.</p>}</div>
      <div><h3>Daily activity</h3>{report.trends.length?<ul>{report.trends.slice(-10).map(([date,item])=><li key={date}>{date} · {item.completed}/{item.scheduled} completed</li>)}</ul>:<p>No scheduled activity.</p>}</div>
    </div>
    <h3>Workout history</h3>
    {report.logs.length?report.logs.map(log=><details key={log.customerEmail+log.date}>
      <summary>{log.date} · {log.title} · {log.complete?'Completed':'In progress'}{!customer&&' · '+log.customerEmail}</summary>
      {log.minutes&&<p>{log.minutes} minutes</p>}{log.notes&&<p>{log.notes}</p>}
      <ul>{log.entries.filter(item=>item.sets.length).map((item,i)=><li key={i}>{exerciseName(item.exerciseId,data.versions.find(v=>v._id===log.versionId)?.program.customExercises??[])}: {
        item.sets.map(set=>set.reps+(item.isTime?' sec':' reps')+(set.weightKg?' × '+set.weightKg+' kg':'')).join(', ')
      }</li>)}</ul>
    </details>):<p>No workouts recorded in this period.</p>}
  </section>
}
