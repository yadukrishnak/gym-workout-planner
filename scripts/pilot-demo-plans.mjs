const starter = {
  id: 'demo-foundations',
  name: 'Staging Strength Foundations',
  tagline: 'A sample customer programme for the staging review.',
  summary: 'Practise two movements at a comfortable effort. Take at least a day off between sessions.',
  daysPerWeek: 2,
  level: 'beginner',
  goals: ['general', 'strength'],
  sessionMinutes: 25,
  bestFor: 'A new lifter practising a simple full-body routine.',
  tradeOff: 'A short routine leaves more time for recovery.',
  equipment: 'Dumbbells',
  days: ['Monday', 'Thursday'].map(weekday => ({
    id: weekday.toLowerCase(), label: weekday, title: 'Full body', subtitle: 'Practise the basic movement patterns.',
    kind: 'core', weekday, estMinutes: 25, blocks: [
      { exerciseId: 'goblet_squat', sets: 2, repsLow: 8, repsHigh: 10, rest: '90 seconds' },
      { exerciseId: 'one_arm_db_row', sets: 2, repsLow: 8, repsHigh: 10, rest: '90 seconds' },
    ],
  })),
}

export const pilotDemoPlans = [
  { planId: starter.id, customerEmail: 'customer@formline.test', status: 'published', program: starter,
    notes: [{ title: 'Starting effort', body: 'Leave two or three repetitions in reserve on each set.' }] },
  { planId: 'demo-other', customerEmail: 'another-customer@formline.test', status: 'published',
    program: { ...starter, id: 'demo-other', name: 'Separate staging account programme' } },
  { planId: 'demo-draft', customerEmail: 'customer@formline.test', status: 'draft',
    program: { ...starter, id: 'demo-draft', name: 'Unpublished staging programme' } },
]
