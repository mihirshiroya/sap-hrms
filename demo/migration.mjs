import {managers,roster,seed} from './ec.mjs'

export function extract() {
  return seed().map(({id,team,manager,base,leave})=>({
    legacyId:id,unit:team,supervisor:manager,monthly:base,annual:leave
  }))
}

export function load(source) {
  const ids=new Set(), errors=[], rows=[]
  for(const [index,r] of source.entries()) {
    const {legacyId:id,unit:team,supervisor:manager,monthly:base,annual:leave}=r
    if(ids.has(id)) errors.push([index,'duplicate'])
    ids.add(id)
    if(!/^E-\d{3}$/.test(id)||!managers.has(team)) errors.push([index,'code'])
    if(managers.get(team)!==manager) errors.push([index,'manager'])
    if(![base,leave].every(v=>Number.isSafeInteger(v)&&v>=0)) errors.push([index,'amount'])
    rows.push({id,team,manager,base,leave})
  }
  if(errors.length) return {errors}
  const totals={people:rows.length,INR:rows.reduce((s,r)=>s+r.base,0),
    annual:rows.reduce((s,r)=>s+r.leave,0)}
  if(totals.people!==100 || totals.INR!==300000 || totals.annual!==1200)
    return {errors:[['control','difference']],totals}
  return {errors,totals,rows,ec:roster(rows)}
}
