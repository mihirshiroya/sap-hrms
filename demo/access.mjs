export function allowed(actor, action, record={}) {
  if (!actor?.id) return false
  switch(action) {
    case 'slip': return actor.role==='Employee' && actor.id===record.id
    case 'team': return actor.role==='Manager' && record.active && actor.id===record.manager
    case 'application': return actor.role==='Interviewer' && actor.id===record.assigned
    case 'prepare': return actor.role==='Payroll'
    case 'approve': return actor.role==='Finance' && actor.id!==record.preparer
    default: return false
  }
}
