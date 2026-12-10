import type { Block, Exercise, MuscleId } from '../types'
import { MUSCLE_BY_ID } from './muscles'

const targets: Record<string, MuscleId[]> = {
  Biceps: ['biceps_long','biceps_short','brachialis'],
  Triceps: ['triceps_long','triceps_lateral','triceps_medial'],
  Forearms: ['forearm_flexors','forearm_extensors','brachioradialis'],
  Quadriceps: ['rectus_femoris','vastus_lateralis','vastus_medialis','vastus_intermedius'],
  Hamstrings: ['bf_long','bf_short','semitendinosus','semimembranosus'],
  Glutes: ['glute_max','glute_med','glute_min'],
  Calves: ['gastrocnemius','soleus'],
}
export const categories = ['Chest','Back','Shoulders','Arms','Biceps','Triceps','Forearms','Legs','Quadriceps','Hamstrings','Glutes','Calves','Abs and core','Full body','Cardio','Mobility and stretching']
export function categoriesFor(ex: Exercise) {
  const top = ex.primary.reduce((a,b)=>a.share>=b.share?a:b)
  const group = MUSCLE_BY_ID[top.muscle].group
  const names = [group==='core'?'Abs and core':group[0].toUpperCase()+group.slice(1)]
  for (const [name,ids] of Object.entries(targets)) {
    if (ex.primary.some(p=>p.share>=20 && ids.includes(p.muscle))) names.push(name)
  }
  if (['farmer_carry','deadlift','kb_clean'].includes(ex.id)) names.push('Full body')
  if (['bike','walk'].includes(ex.id)) names.push('Cardio')
  if (['cat_stretch','quad_stretch'].includes(ex.id)) names.push('Mobility and stretching')
  return names
}
export function startingBlock(ex: Exercise): Block {
  const base={exerciseId:ex.id,sets:2,repsLow:8,repsHigh:12,rest:'90 sec'}
  if (['bike','walk'].includes(ex.id)) return {...base,isTime:true,sets:1,repsLow:300,repsHigh:600,rest:'As needed'}
  if (['plank','side_plank','farmer_carry','quad_stretch'].includes(ex.id)) return {...base,isTime:true,repsLow:15,repsHigh:30,rest:'60 sec'}
  if (ex.id==='cat_stretch') return {...base,sets:1,repsLow:5,repsHigh:8,rest:'As needed'}
  if (ex.id==='kb_clean') return {...base,repsLow:3,repsHigh:5,rest:'2 min'}
  return ex.pattern==='isolation'?{...base,repsLow:10,repsHigh:15,rest:'60 sec'}:base
}
export function dose(b:Block) {
  return b.sets+' × '+b.repsLow+(b.repsHigh!==b.repsLow?'–'+b.repsHigh:'')+(b.isTime?' sec':' reps')
}

