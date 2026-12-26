export function directory() {
  const sessions=new Map(), audit=[]
  const roles=new Map([['reader','Metadata'],['P','Payroll'],['F','Finance'],
    ['S','Manager'],['O','Manager'],['E-101','Employee']])
  function log(event) { audit.push({correlation:audit.length+1,event}) }
  return {
    audit,
    signIn(id) {
      if(!roles.has(id)) throw Error('Unknown persona')
      const token={}
      sessions.set(token,Object.freeze({id,role:roles.get(id)}))
      log('login')
      return token
    },
    actor(token) {
      if(!sessions.has(token)) throw Error('Expired session')
      return sessions.get(token)
    },
    metadata(token) {
      if(this.actor(token).role!=='Metadata') throw Error('Denied')
      log('metadata')
      return ['id','team','manager','base','leave']
    },
    logout(token) { sessions.delete(token); log('logout') }
  }
}
