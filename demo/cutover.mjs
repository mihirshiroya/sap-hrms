import {meets} from './targets.mjs'
import {reconcile} from './cycle.mjs'

export function decision(cycles,incident=false) {
  const hold={status:'HOLD',register:'Incumbent',outbound:false}
  if(incident || cycles.length!==2) return hold
  try {
    for(const [i,c] of cycles.entries()) {
      if(c.period!==['2026-06','2026-07'][i] || !c.revoked || !c.acknowledged ||
        !meets(c.metrics) || c.report.headcount!==100 || c.receipt.count!==100 ||
        c.receipt.held.length || c.receipt.quarantine.length) return hold
      const totals=reconcile(c.slips,i===1)
      if(c.receipt.amount!==totals.net ||
        Object.keys(totals).some(k=>c.totals[k]!==totals[k])) return hold
    }
  } catch { return hold }
  return {status:'DEMO GO',register:'Simulation',outbound:false}
}
