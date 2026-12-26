import {decision} from './cutover.mjs'

export function operations() {
  const history=[]
  let incident=false
  function record(action,cycles) {
    if(action==='incident') incident=true
    if(action==='resolve') incident=false
    const result=decision(cycles,incident||!['run','resolve'].includes(action))
    const entry={...result,action,incident,periods:cycles.length,
      handover:result.status==='DEMO GO' && !incident}
    history.push(Object.freeze(entry))
    return entry
  }
  return {record,history}
}
