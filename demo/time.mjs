import {policy} from './policy.mjs'

export function timesheet() {
  let minutes=0, exception='Missing punch', approved=false, leave=0
  function submit(intervals) {
    approved=false
    minutes=0
    exception='Missing punch'
    let end=-1, sum=0
    for(const [start,stop,pause=policy.breakMinutes] of intervals) {
      if(![start,stop,pause].every(Number.isInteger)) return
      if(Math.min(start,stop,pause)<0 || Math.max(start,stop)>=1440) throw Error('Invalid time')
      if(start<end) { exception='Overlap'; return }
      end=stop<start?stop+1440:stop
      if(end-start<=pause) throw Error('Invalid break')
      sum+=end-start-pause
    }
    if(sum) { minutes=sum; exception=null }
  }
  return {
    submit,
    approve(role) {
      if(exception || !['Manager','Delegate'].includes(role)) throw Error('On hold')
      approved=true
    },
    approveLeave(days,role) {
      if(role!=='Manager'||!Number.isInteger(days)||days<1||days>policy.leaveDays-leave)
        throw Error('Leave denied')
      leave+=days
    },
    cancelLeave(){ leave=0 },
    get report() {
      return {hours:minutes/60,exception,approved,exportHours:approved?minutes/60:0,
        absences:leave,balance:policy.leaveDays-leave}
    }
  }
}

export function teamReport(sheets) {
  const rows=sheets.map(s=>s.report)
  return {hours:rows.reduce((n,r)=>n+r.exportHours,0),
    absences:rows.reduce((n,r)=>n+r.absences,0),exceptions:rows.filter(r=>r.exception).length}
}
