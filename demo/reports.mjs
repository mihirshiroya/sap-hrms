import {allowed} from './access.mjs'
import {policy} from './policy.mjs'

export function review(manager,worker,goals) {
  if(!allowed(manager,'team',worker)) throw Error('Outside team')
  let total=0, weighted=0
  for(const [weight,score] of goals) {
    if(!Number.isInteger(weight)||weight<=0||!Number.isFinite(score)||score<1||score>5)
      throw Error('Invalid goal')
    total+=weight
    weighted+=weight*score
  }
  if(total!==100) throw Error('Weights must total 100')
  const score=Math.round(weighted+1e-9)/100
  return {score,acknowledge:actor=>actor.role==='Employee' && actor.id===worker.id}
}

export function analytics(rows,opening,exits,team) {
  const active=rows.filter(r=>r.active && (!team||r.team===team))
  if(active.length<policy.minimumGroup) return {suppressed:true}
  const bands=[0,0]
  for(const row of active) {
    if(!Number.isFinite(row.base)) throw Error('Missing pay fixture')
    bands[Number(row.base>=3000)]++
  }
  return {team:team??'All',headcount:active.length,
    attrition:opening?100*exits/opening:'N/A',
    bands:bands.map(n=>n<policy.minimumGroup?null:n), refreshed:new Date().toISOString()}
}
