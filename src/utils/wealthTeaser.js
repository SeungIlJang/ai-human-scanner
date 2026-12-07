// What the closed wealth card says about the readings behind the "details" button.
// Everything here is computed from the actual result: the questions name what each hidden reading answers,
// the favorable / caution marks are the real direction of each reading, and the counts are real counts.
// Nothing is promised that the opened details do not contain.

const SHOWN = 5

// The hidden readings. First the feature that decided the wealth grade: the card names it, so the grade is
// tied to the face, but what the text says about it waits behind the button. Then the rest, most notable
// first: the other wealth features, the course of wealth when the face has one, and the palaces.
export function maskedReadings({ wealth, palaces }) {
  // A face with every wealth feature near the reference has no deciding feature.
  const lead = wealth.lead.key ? wealth.lead : null
  const rest = [
    ...wealth.parts.filter(part => part.key !== lead?.key),
    ...(wealth.course ? [wealth.course] : []),
    ...palaces.items
  ].map(item => ({ question: item.question, tone: item.tone, strength: item.strength }))
  // Readings that say something come before the ones near the reference; within each, the stronger first.
  // The sort is stable, so equal ones keep the order of the rule file.
  const ranked = [...rest].sort((a, b) => (b.tone !== 'plain') - (a.tone !== 'plain') || b.strength - a.strength)
  const all = lead ? [{ question: `재물운을 가른 곳: ${lead.name}`, tone: lead.tone, lead: true }, ...ranked] : ranked
  return {
    rows: all.slice(0, SHOWN).map(({ question, tone, lead = false }) => ({ question, tone, lead })),
    more: Math.max(0, all.length - SHOWN),
    total: all.length,
    good: all.filter(item => item.tone === 'good').length,
    caution: all.filter(item => item.tone === 'caution').length
  }
}

// One sentence on what is hidden. It never claims a kind of reading that is not there.
export function teaserText({ good, caution }) {
  if (good && caution) return `좋은 풀이 ${good}개와 조심할 풀이 ${caution}개가 숨어 있어요.`
  if (caution) return `조심할 풀이 ${caution}개가 숨어 있어요.`
  if (good) return `좋은 풀이 ${good}개가 숨어 있어요.`
  return '풀이는 대부분 보통으로 나왔어요.'
}

// The button states the action and the reward, as the rewarded-ad policy requires.
export function openLabel({ total, hasAds, unlocked }) {
  if (unlocked) return '풀이 다시 펼치기'
  return hasAds ? `광고 보고 풀이 ${total}가지 열기` : `풀이 ${total}가지 열기`
}

export const TONE_LABEL = { good: '길함', caution: '주의', plain: '보통' }
