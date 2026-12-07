import test from 'node:test'
import assert from 'node:assert/strict'
import { createPhysiognomyScores } from '../src/services/physiognomyScore.js'
import { maskedReadings, openLabel, teaserText } from '../src/utils/wealthTeaser.js'
import rules from '../src/data/physiognomy-rules.json' with { type: 'json' }

const reference = Object.fromEntries(rules.rules.flatMap(rule =>
  rule.sections ? rule.sections.map(key => [key, rule.sectionScales[key][0]]) : [[rule.metric, rule.center]]))
const score = metrics => createPhysiognomyScores([{ metrics: { ...reference, ...metrics } }])

test('every hidden reading has a question, and the marks match what the opened details say', () => {
  const face = score({ noseWidth: 26.5, mouthWidth: 29, jawWidth: 88, foreheadWidth: 65, browGap: 15, browLength: 200 })
  const everything = [...face.wealth.parts, face.wealth.course, ...face.palaces.items]
  for (const item of everything) {
    assert.ok(item.question.endsWith('?'), item.question)
    assert.ok(['good', 'caution', 'plain'].includes(item.tone), item.question)
  }
  const tone = key => [...face.wealth.parts, ...face.palaces.items].find(item => item.key === key).tone
  assert.equal(tone('noseWidth'), 'good')       // 金甲櫃豐，富貴不窮
  assert.equal(tone('mouthWidth'), 'caution')   // 口小而短者貧
  assert.equal(tone('life'), 'caution')         // 眉接交相成下賤
  assert.equal(tone('siblings'), 'good')        // 眉毛過目，兄弟和睦
  assert.equal(tone('fortune'), 'caution')      // 頦圓額窄，須知苦在初年
  assert.equal(face.wealth.course.tone, 'good') // 天薄地豐，始貧終富
  assert.equal(score({ foreheadWidth: 81, jawWidth: 72 }).wealth.course.tone, 'caution') // 有天無地，先富後貧
})

test('the counts on the closed card are the real counts of hidden readings', () => {
  const face = score({ noseWidth: 26.5, mouthWidth: 29, jawWidth: 88, foreheadWidth: 65, browGap: 15, browLength: 200 })
  const masked = maskedReadings(face)
  const hidden = [...face.wealth.parts, face.wealth.course, ...face.palaces.items]
  assert.equal(masked.total, hidden.length)
  assert.equal(masked.good, hidden.filter(item => item.tone === 'good').length)
  assert.equal(masked.caution, hidden.filter(item => item.tone === 'caution').length)
  assert.equal(masked.rows.length + masked.more, masked.total)
  // The feature that decided the grade is named first, once, with its reading masked like the others.
  assert.deepEqual(masked.rows[0], { question: `재물운을 가른 곳: ${face.wealth.lead.name}`, tone: face.wealth.lead.tone, lead: true })
  assert.ok(!masked.rows.some(row => row.question === face.wealth.lead.question))
  assert.equal(masked.rows.filter(row => row.lead).length, 1)
  assert.match(teaserText(masked), new RegExp(`좋은 풀이 ${masked.good}개와 조심할 풀이 ${masked.caution}개`))
})

test('notable readings are listed before ordinary ones, strongest first', () => {
  const masked = maskedReadings(score({ mouthWidth: 29, jawWidth: 81 }))
  const rest = masked.rows.filter(row => !row.lead)
  assert.equal(rest[0].tone === 'plain', false)
  const tones = rest.map(row => row.tone !== 'plain')
  assert.deepEqual(tones, [...tones].sort((a, b) => b - a), 'no ordinary reading comes before a notable one')
})

test('an ordinary face is not teased with readings it does not have', () => {
  const masked = maskedReadings(score({}))
  // Only the even three sections stand out on the reference face.
  assert.equal(masked.caution, 0)
  assert.equal(masked.good, 1)
  assert.equal(teaserText(masked), '좋은 풀이 1개가 숨어 있어요.')
  // No wealth feature stands out, so no feature is named as the one that decided the grade.
  assert.ok(!masked.rows.some(row => row.lead))
  assert.equal(teaserText({ good: 0, caution: 0 }), '풀이는 대부분 보통으로 나왔어요.')
  assert.equal(teaserText({ good: 0, caution: 2 }), '조심할 풀이 2개가 숨어 있어요.')
})

test('the button names the action and the reward', () => {
  assert.equal(openLabel({ total: 10, hasAds: true, unlocked: false }), '광고 보고 풀이 10가지 열기')
  assert.equal(openLabel({ total: 10, hasAds: false, unlocked: false }), '풀이 10가지 열기')
  assert.equal(openLabel({ total: 10, hasAds: true, unlocked: true }), '풀이 다시 펼치기')
})
