import test from 'node:test'
import assert from 'node:assert/strict'
import {profile} from '../demo/profile.mjs'

test('01 India sandbox', () => {
  assert.equal(profile.outbound,false)
  assert.equal(new Intl.DateTimeFormat('en-GB',{timeZone:profile.zone}).format(new Date(profile.payday)), '30/06/2026')
})
import {meets} from '../demo/targets.mjs'
test('02 charter thresholds',()=>{
  const row={joined:95,offers:100,approved:98,due:100,duplicates:0}
  assert.ok(meets(row))
  for(const change of [{duplicates:1},{approved:97},{joined:94},{due:0}])
    assert.ok(!meets({...row,...change}))
})
import {route,policy} from '../demo/policy.mjs'
test('03 unknown exceptions are held',()=>{
  assert.equal(route('match'),'HR')
  assert.equal(route('unknown'),'Hold')
  assert.equal(policy.minimumGroup,5)
})
import {allowed} from '../demo/access.mjs'
test('04 reject unknown scopes and self-approval',()=>{
  assert.ok(!allowed({id:'A',role:'Finance'},'approve',{preparer:'A'}))
  assert.ok(!allowed({id:'A',role:'HR'},'admin'))
  assert.ok(!allowed(null,'slip'))
})
import {directory} from '../demo/identity.mjs'
test('05 scoped metadata and revocation',()=>{
  const d=directory(), t=d.signIn('reader')
  assert.ok(d.metadata(t).includes('team'))
  assert.throws(()=>directory().metadata(t))
  assert.throws(()=>d.metadata(d.signIn('P')))
  assert.throws(()=>d.signIn('root'))
  d.logout(t)
  assert.throws(()=>d.metadata(t))
  assert.deepEqual(d.audit[0],{correlation:1,event:'login'})
})
import {roster,seed} from '../demo/ec.mjs'
test('06 EC1 effective access across hire, transfer, exit and rehire',()=>{
  const ec=roster(), id='E-101'
  const sees=(manager,date)=>allowed({id:manager,role:'Manager'},'team',ec.at(id,date))
  assert.equal(ec.active('2026-06-01').length,100)
  ec.change(id,'hire','2026-06-02','Support')
  ec.change(id,'transfer','2026-06-26','Operations')
  assert.ok(sees('S','2026-06-25') && !sees('O','2026-06-25'))
  assert.ok(!sees('S','2026-06-26') && sees('O','2026-06-26'))
  ec.change(id,'exit','2026-06-30')
  assert.ok(!sees('O','2026-06-30'))
  ec.change(id,'rehire','2026-07-01')
  assert.ok(sees('O','2026-07-01'))
  assert.throws(()=>ec.change(id,'hire','2026-07-02','Support'))
  assert.throws(()=>ec.change(id,'exit','2026-02-30'))
})
import {hiring} from '../demo/hiring.mjs'
test('07 R1 and O1 approval, withdrawal, visibility, clearance and rescission',()=>{
  const h=hiring()
  assert.throws(()=>h.advance('posted'))
  for(const job of [h,hiring()]){
    ;['approved','posted','applied'].forEach(job.advance)
    job.schedule('Monday')
    job.schedule('Tuesday')
    assert.equal(job.state.invite,'Tuesday')
    assert.ok(job.visible({role:'Interviewer',id:'I-1'}))
    assert.ok(!job.visible({role:'Interviewer',id:'I-2'}))
    if(job===h){
      job.cancel()
      assert.throws(()=>job.advance('offered'))
      continue
    }
    ;['offered','accepted','accepted'].forEach(job.advance)
    assert.equal(job.state.starts,1)
    assert.equal(job.clear({}),'HR review')
    assert.equal(job.clear({match:'resolved'}),'Returned')
    assert.equal(job.clear({match:'resolved',documents:true,equipment:true}),'cleared')
    job.cancel()
    assert.deepEqual(job.state.tasks,[])
    assert.ok(!job.state.account)
  }
})
import {timesheet,teamReport} from '../demo/time.mjs'
test('08 T1 time, exceptions, overnight and leave',()=>{
  const t=timesheet()
  t.submit([[540,null]])
  assert.throws(()=>t.approve('Manager'))
  t.submit([[540,800],[750,900]])
  assert.equal(t.report.exception,'Overlap')
  t.submit([[1320,360]])
  assert.equal(t.report.hours,7.5)
  t.submit([[540,1020]])
  assert.equal(t.report.exportHours,0)
  assert.throws(()=>t.approve('Employee'))
  t.approve('Delegate')
  assert.throws(()=>t.approveLeave(13,'Manager'))
  t.approveLeave(2,'Manager')
  assert.deepEqual(teamReport([t,timesheet()]),{hours:7.5,absences:2,exceptions:1})
  t.cancelLeave()
  assert.equal(t.report.balance,12)
})
import {preview} from '../demo/pay.mjs'
test('09 P1 replay, hold, separation and privacy',()=>{
  const t=timesheet(), p={role:'Payroll',id:'P'}, user={role:'Employee',id:'E-101'}
  const data={id:user.id,period:'2026-06',bonuses:[['A',200],['A',200]]}
  assert.throws(()=>preview(p,t,data))
  t.submit([[540,1020]])
  t.approve('Manager')
  assert.throws(()=>preview(p,t,{...data,bonuses:[['A',1],['A',2]]}))
  const run=preview(p,t,data)
  assert.throws(()=>run.read(user))
  assert.throws(()=>run.approve({role:'Finance',id:'P'}))
  run.approve({role:'Finance',id:'F'})
  assert.throws(()=>run.read({...user,id:'E-017'}))
  assert.equal(run.read(user).net,2750)
  assert.equal(run.read(user).ref,'2026-06/E-101')
})
import {review,analytics} from '../demo/reports.mjs'
test('10 F1 rounding, team limits and A1 suppression',()=>{
  const m={role:'Manager',id:'S'}, row=roster().at('E-042','2026-06-01')
  assert.throws(()=>review(m,row,[[90,4]]))
  assert.throws(()=>review({...m,id:'O'},row,[[100,5]]))
  const form=review(m,row,[[50,4.25],[50,4.26]])
  assert.equal(form.score,4.26)
  assert.ok(form.acknowledge({role:'Employee',id:row.id}))
  const rows=seed().map(r=>({...r,active:true}))
  assert.deepEqual(analytics(rows.slice(0,4),4,1),{suppressed:true})
  assert.equal(analytics(rows,0,0).attrition,'N/A')
  assert.equal(analytics(rows,50,1,'Support').headcount,50)
  assert.deepEqual(analytics(rows,100,1).bands,[null,100])
})
import {inbox,revoked} from '../demo/inbox.mjs'
test('11 interrupted batch, replay and independent revocation',()=>{
  const bus=inbox(), a={key:'a',group:profile.group,amount:2750}
  const batch=[a,{...a,key:'b'},{...a,key:'c',uncertain:true},{...a,key:'d',group:'X'}]
  assert.throws(()=>bus.deliver(batch,1))
  assert.ok(bus.alerts[0].delayMinutes<=15)
  for(let i=0;i<2;i++) assert.deepEqual(bus.deliver(batch),{count:2,amount:5500,held:['c'],quarantine:['d']})
  assert.throws(()=>bus.deliver([{...a,amount:1}]))
  const exit={event:'exit',id:'E-017'}
  assert.ok(!revoked(exit,new Map()))
  assert.ok(revoked(exit,new Map([[exit.id,false]])))
})
import {load,extract} from '../demo/migration.mjs'
test('12 trial one rejects corrupt rows, trial two reconciles',()=>{
  const rows=extract()
  rows.push({...rows[0],unit:'Bad',supervisor:'X',monthly:-1})
  const first=load(rows)
  assert.deepEqual(first.errors.map(e=>e[1]),['duplicate','code','manager','amount'])
  assert.ok(!first.ec)
  rows.pop()
  const second=load(rows)
  assert.deepEqual(second.totals,{people:100,INR:300000,annual:1200})
  assert.equal(second.ec.active('2026-06-01').length,100)
  rows[1].annual=0
  assert.ok(load(rows).errors.length)
})
import {rehearse,reconcile} from '../demo/cycle.mjs'
test('13 parallel runs and gate failures',()=>{
  const [june,july]=rehearse()
  assert.deepEqual(june.totals,{gross:300200,deductions:45000,tax:0,net:255200,posting:255200})
  assert.deepEqual(july.totals,{gross:299950,deductions:45000,tax:5000,net:249950,posting:249950})
  for(const cycle of [june,july]){
    assert.ok(cycle.revoked && cycle.acknowledged && meets(cycle.metrics))
    assert.equal(cycle.receipt.amount,cycle.totals.net)
    assert.equal(cycle.report.headcount,100)
    assert.equal(cycle.report.attrition,1)
  }
  const changed=structuredClone(june.slips)
  changed[0].net++
  assert.throws(()=>reconcile(changed,false),/Difference/)
  assert.throws(()=>reconcile(changed.slice(1),false),/Missing/)
})
import {decision} from '../demo/cutover.mjs'
test('14 freeze and fallback',()=>{
  const runs=rehearse()
  assert.equal(decision(runs).status,'DEMO GO')
  assert.equal(decision([]).status,'HOLD')
  assert.equal(decision(runs,true).register,'Incumbent')
  runs[1].revoked=false
  assert.equal(decision(runs).status,'HOLD')
  runs[1].revoked=true
  runs[0].totals.net++
  assert.equal(decision(runs).status,'HOLD')
  assert.equal(decision(runs).outbound,false)
})
import {operations} from '../demo/operations.mjs'
test('15 incident persists until resolved and fallback prevents handover',()=>{
  const ops=operations(), cycles=rehearse()
  assert.ok(ops.record('run',cycles).handover)
  assert.ok(!ops.record('incident',cycles).handover)
  assert.ok(!ops.record('run',cycles).handover)
  assert.ok(ops.record('resolve',cycles).handover)
  assert.ok(!ops.record('fallback',cycles).handover)
  assert.equal(ops.history.length,5)
  assert.ok(ops.history.every(r=>!r.outbound))
})
