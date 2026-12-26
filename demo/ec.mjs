import {profile} from './profile.mjs'
import {policy} from './policy.mjs'

export const managers=new Map([['Support','S'],['Operations','O']])
export function seed() {
  return Array.from({length:profile.opening},(_,i)=>{
    const team=i%2?'Support':'Operations'
    return {id:'E-'+String(i+1).padStart(3,'0'),team,manager:managers.get(team),
      base:3000,leave:policy.leaveDays}
  })
}

export function roster(rows=seed()) {
  const history=new Map()
  function change(id,event,date,team) {
    if(!/^E-\d{3}$/.test(id) || !/^\d{4}-\d\d-\d\d$/.test(date) ||
      new Date(date).toISOString().slice(0,10)!==date) throw Error('Invalid record')
    const list=history.get(id)??[], previous=list.at(-1)
    if(previous && date<=previous.date) throw Error('Date conflict')
    const valid=previous ? (previous.active?['transfer','exit']:['rehire']) : ['hire']
    if(!valid.includes(event)) throw Error('Invalid transition')
    team=team??previous?.team
    if(!managers.has(team)) throw Error('Unknown team')
    list.push(Object.freeze({id,event,date,team,manager:managers.get(team),active:event!=='exit'}))
    history.set(id,list)
  }
  for(const row of rows) change(row.id,'hire','2026-01-01',row.team)
  function at(id,date) { return history.get(id)?.findLast(row=>row.date<=date) }
  return {change,at,active:date=>Array.from(history.keys(),id=>at(id,date)).filter(r=>r?.active)}
}
