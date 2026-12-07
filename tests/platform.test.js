import test from 'node:test'
import assert from 'node:assert/strict'
import { storeFor, storeSearchLabel } from '../src/utils/platform.js'

const ios = { label: 'App Store에서 앱 받기', url: 'https://apps.apple.com/app/id1' }
const android = { label: 'Google Play에서 앱 받기', url: 'https://play.google.com/store/apps/details?id=a' }
const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15'
const galaxy = 'Mozilla/5.0 (Linux; Android 14; SM-S921N) AppleWebKit/537.36 Chrome/126.0 Mobile Safari/537.36'
const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15'

test('a phone is offered its own store only when that listing is public', () => {
  assert.equal(storeFor(iphone, { ios, android: null }), ios)
  assert.equal(storeFor(galaxy, { ios, android: null }), null)
  assert.equal(storeFor(galaxy, { ios, android }), android)
  assert.equal(storeFor(mac, { ios, android }), null)
})

test('a shared image names the stores that have the app', () => {
  assert.equal(storeSearchLabel({ ios, android: null }, '모두의 인성측정'), 'App Store에서 ‘모두의 인성측정’ 검색')
  assert.equal(storeSearchLabel({ ios, android }, '모두의 인성측정'), 'App Store · Google Play에서 ‘모두의 인성측정’ 검색')
  assert.equal(storeSearchLabel({ ios: null, android: null }, '모두의 인성측정'), null)
})
