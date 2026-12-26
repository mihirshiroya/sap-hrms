import test from 'node:test'
import assert from 'node:assert/strict'
import {profile} from '../demo/profile.mjs'

test('01 India sandbox', () => {
  assert.equal(profile.outbound,false)
  assert.equal(new Intl.DateTimeFormat('en-GB',{timeZone:profile.zone}).format(new Date(profile.payday)), '30/06/2026')
})
