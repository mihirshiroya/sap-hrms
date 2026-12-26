import {profile} from './profile.mjs'
import {directory} from './identity.mjs'
import {hiring} from './hiring.mjs'
import {timesheet} from './time.mjs'
import {preview} from './pay.mjs'
import {review,analytics} from './reports.mjs'
import {inbox,revoked} from './inbox.mjs'
import {load,extract} from './migration.mjs'

const fields=['gross','deductions','tax','net','posting']
function incumbent(id,july) {
  // Frozen comparison fixtures, independent of preview arithmetic.
  if(id==='E-101') return july?[2950,450,50,2450,2450]:[3200,450,0,2750,2750]
  return july?[3000,450,50,2500,2500]:[3000,450,0,2550,2550]
}

export function reconcile(slips,july) {
  const expectedIds=new Set(Array.from({length:101},(_,i)=>'E-'+String(i+1).padStart(3,'0')))
  expectedIds.delete(july?'E-018':'E-017')
  const totals={}
  for(const slip of slips) {
    if(!expectedIds.delete(slip.id)) throw Error('Unexpected person')
    const expected=incumbent(slip.id,july)
    fields.forEach((key,i)=>{
      if(slip[key]!==expected[i]) throw Error('Difference in '+key)
      totals[key]=(totals[key]??0)+slip[key]
    })
  }
  if(expectedIds.size) throw Error('Missing person')
  return totals
}

export function rehearse() {
  const {ec,rows}=load(extract())
  const d=directory()
  const persona=id=>d.actor(d.signIn(id))
  const preparer=persona('P'), finance=persona('F'), employee=persona('E-101')
  const job=hiring()
  ;['approved','posted','applied'].forEach(job.advance)
  job.schedule('2026-05-28')
  job.advance('offered')
  job.advance('accepted')
  job.clear({match:'resolved',documents:true,equipment:true})
  const hires=inbox()
  const hire={key:'C-101',group:profile.group,amount:0,cleared:job.state.account}
  hires.deliver([hire,hire])
  if(!hires.read(hire.key)?.cleared) throw Error('Uncleared hire')
  ec.change(employee.id,'hire','2026-06-02','Support')
  ec.change('E-042','transfer','2026-06-26','Operations')
  const accounts=new Map()
  return ['2026-06','2026-07'].map((period,index)=>{
    const july=index===1, date=period+(july?'-31':'-30')
    if(july) {
      ec.change('E-017','rehire','2026-07-01')
      accounts.set('E-017',true)
    }
    const exiting=july?'E-018':'E-017'
    ec.change(exiting,'exit',date)
    const identity=inbox(), time=inbox(), payslips=inbox()
    const exit=ec.at(exiting,date)
    accounts.set(exiting,true)
    identity.deliver([{key:date,group:profile.group,amount:0,exit}])
    accounts.set(identity.read(date).exit.id,false)
    const active=ec.active(date).map(r=>({...r,base:rows.find(x=>x.id===r.id)?.base??3000}))
    const slips=active.map(({id,base})=>{
      const sheet=timesheet(), special=id===employee.id
      if(special) sheet.submit([[540,null]])
      sheet.submit([[540,1020]])
      sheet.approve('Manager')
      const key=period+'/'+id
      time.deliver([{key,group:profile.group,amount:0,report:sheet.report}])
      const run=preview(preparer,time.read(key),{id,base,period,
        bonuses:special&&!july?[['JUNE',200]]:[],retro:special&&july?100:0,
        unpaid:special&&july?150:0,tax:july?50:0})
      run.approve(finance)
      const slip=run.read({id,role:'Employee'})
      const message={key,group:profile.group,amount:slip.net}
      payslips.deliver([message,message])
      return slip
    })
    const totals=reconcile(slips,july)
    const receipt=payslips.deliver([])
    const form=review(persona('S'),ec.at(employee.id,date),[[60,4],[40,5]])
    return {period,totals,receipt,slips,score:form.score,acknowledged:form.acknowledge(employee),
      revoked:revoked(exit,accounts),report:analytics(active,100,1),
      metrics:{joined:1,offers:1,approved:time.deliver([]).count,due:active.length,
        duplicates:slips.length-receipt.count}}
  })
}
