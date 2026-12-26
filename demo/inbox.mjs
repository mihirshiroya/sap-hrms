import {profile} from './profile.mjs'

export function inbox() {
  const received=new Map(), alerts=[]
  function deliver(batch,interruptAt=-1) {
    const held=[], quarantine=[]
    for(const [index,row] of batch.entries()) {
      if(index===interruptAt) {
        alerts.push({event:'Batch interrupted',delayMinutes:0})
        throw Error('Retry batch')
      }
      if(!row.key || row.group!==profile.group || !Number.isSafeInteger(row.amount) || row.amount<0) {
        quarantine.push(row.key)
        continue
      }
      if(row.uncertain) { held.push(row.key); continue }
      const prior=received.get(row.key)
      if(prior && JSON.stringify(prior)!==JSON.stringify(row)) throw Error('Conflicting replay')
      received.set(row.key,structuredClone(row))
    }
    return {held,quarantine,count:received.size,
      amount:[...received.values()].reduce((sum,r)=>sum+r.amount,0)}
  }
  return {deliver,alerts,read:key=>structuredClone(received.get(key))}
}

export function revoked(exit,accounts) {
  return exit?.event==='exit' && accounts.get(exit.id)===false
}
