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
