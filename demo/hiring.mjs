import {allowed} from './access.mjs'

export function hiring() {
  const path=['draft','approved','posted','applied','interview','offered','accepted']
  let status='draft', invite, starts=0
  function advance(next) {
    if(next==='accepted' && status==='accepted') return
    if(!path.includes(status) || path[path.indexOf(status)+1]!==next) throw Error('Blocked stage')
    status=next
    if(status==='accepted') starts++
  }
  return {
    advance,
    get state() {
      return {status,invite,starts,account:status==='cleared',
        tasks:status==='accepted'?['match','documents','equipment']:[]}
    },
    schedule(slot) {
      if(status==='applied') advance('interview')
      if(status!=='interview') throw Error('No interview')
      invite=slot
    },
    visible(actor) {
      return status==='interview' && allowed(actor,'application',{assigned:'I-1'})
    },
    cancel() {
      if(['accepted','offered','cleared'].includes(status)) status='rescinded'
      else if(['applied','interview'].includes(status)) status='withdrawn'
      else throw Error('Cannot cancel')
      invite=undefined
    },
    clear({match,documents,equipment}) {
      if(status!=='accepted') throw Error('No checklist')
      if(match!=='resolved') return 'HR review'
      if(!documents || !equipment) return 'Returned'
      status='cleared'
      return status
    }
  }
}
