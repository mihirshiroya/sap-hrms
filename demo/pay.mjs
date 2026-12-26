import {allowed} from './access.mjs'

export function preview(actor,sheet,{id,period,base=3000,bonuses=[],retro=0,
  unpaid=0,deductions=450,tax=0}) {
  if(!allowed(actor,'prepare') || !sheet.report.approved) throw Error('Payroll held')
  if(!/^E-\d{3}$/.test(id)||!/^2026-(06|07)$/.test(period)) throw Error('Invalid run')
  const awards=new Map()
  for(const [key,value] of bonuses) {
    if(!key || (awards.has(key) && awards.get(key)!==value)) throw Error('Award conflict')
    awards.set(key,value)
  }
  const amounts=[base,retro,unpaid,deductions,tax,...awards.values()]
  if(amounts.some(n=>!Number.isSafeInteger(n)||n<0)) throw Error('Invalid amount')
  const gross=base+retro-unpaid+[...awards.values()].reduce((a,b)=>a+b,0)
  const net=gross-deductions-tax
  if(net<0 || !Number.isSafeInteger(gross)) throw Error('Invalid preview')
  const slip=Object.freeze({id,ref:period+'/'+id,gross,deductions,tax,net,posting:net})
  let checked=false
  return {
    approve(checker) {
      if(!allowed(checker,'approve',{preparer:actor.id})) throw Error('Separate approver required')
      checked=true
    },
    read(viewer) {
      if(!checked || !allowed(viewer,'slip',slip)) throw Error('Restricted')
      return slip
    }
  }
}
