<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { rewardGate } from '../services/rewardGate.js'

// The wealth reading. Closed, it shows the grade and the one feature that says the most about it, with
// the passage, so the grade always comes with its reason. The rest stays a surprise: the "details" button
// opens the reading feature by feature, with the twelve-palace fortunes. Once unlocked it can be folded
// and reopened freely.
const props = defineProps({ scores: { type: Object, required: true } })
// What the closed card lists with the answers masked: a few entries by name, and how many more there are.
// Two wealth features, the course of wealth when the face has one, then palaces from "career" on,
// which are the ones people ask about first. The feature already explained above the list is left out.
const SHOWN = 5
const locked = computed(() => {
  const { wealth, palaces } = props.scores
  const hidden = wealth.parts.filter(part => part.key !== wealth.lead.key)
  const all = [
    ...hidden.map(part => `${part.role} · ${part.name}`),
    ...(wealth.course ? ['재물의 흐름 · 이마와 턱'] : []),
    ...palaces.items.map(item => `${item.role} · ${item.name}`)
  ]
  const picked = [...hidden.slice(0, 2).map(part => `${part.role} · ${part.name}`), ...(wealth.course ? ['재물의 흐름 · 이마와 턱'] : [])]
  for (const item of palaces.items.slice(2)) if (picked.length < SHOWN) picked.push(`${item.role} · ${item.name}`)
  return { shown: picked, more: all.length - picked.length }
})
const card = ref(null), unlocked = ref(false), opened = ref(false), busy = ref(false), hasAds = ref(false), adReady = ref(false), notice = ref('')
// Load the ad while the user reads the summary, so the button responds at once.
onMounted(async () => {
  hasAds.value = await rewardGate.hasAds()
  adReady.value = await rewardGate.prepare()
})
async function open() {
  if (busy.value) return
  if (unlocked.value) { opened.value = true; return }
  busy.value = true
  notice.value = ''
  try {
    // The first load may have failed or still be running; try once more before opening without an ad.
    if (hasAds.value && !adReady.value) adReady.value = await rewardGate.prepare()
    unlocked.value = opened.value = await rewardGate.unlock(adReady.value)
    if (!opened.value) {
      notice.value = '광고를 끝까지 보면 자세한 풀이가 열려요.'
      // A shown ad is used up. Load another for the next try.
      adReady.value = await rewardGate.prepare()
    }
  } finally { busy.value = false }
}
async function fold() {
  opened.value = false
  // The details are long; once they are gone, bring the card back into view so the user is not left far below it.
  await nextTick()
  card.value?.scrollIntoView({ block: 'nearest' })
}
</script>

<template>
  <section ref="card" class="wealth-card" aria-labelledby="wealth-title">
    <div class="wealth-head">
      <h3 id="wealth-title"><span>{{ scores.wealth.title }}</span>💰 {{ scores.wealth.name }}</h3>
      <button v-if="!opened" class="wealth-more" :disabled="busy" aria-controls="wealth-details" aria-expanded="false" @click="open">
        {{ hasAds && !unlocked ? '광고 보고 자세히' : '자세히' }} ▾
      </button>
      <button v-else class="wealth-more wealth-fold" aria-controls="wealth-details" aria-expanded="true" @click="fold">접기 ▴</button>
    </div>
    <p class="wealth-coins" :aria-label="`재물운 5단계 중 ${scores.wealth.coins}단계`">
      <i v-for="n in 5" :key="n" :class="{ on: n <= scores.wealth.coins }" aria-hidden="true"></i>
      <span v-if="opened">재물 자리 {{ scores.wealth.parts.length }}곳 중 좋은 곳 {{ scores.wealth.favorable }}, 불리한 곳 {{ scores.wealth.unfavorable }}</span>
    </p>
    <p class="wealth-lead">{{ scores.wealth.lead.text }}</p>
    <p v-if="scores.wealth.lead.quote" class="reading-quote">
      <q lang="zh-Hant">{{ scores.wealth.lead.quote }}</q>
      <a :href="scores.wealth.lead.url" target="_blank" rel="noopener">{{ scores.wealth.lead.reference }}</a>
    </p>
    <template v-if="!opened">
      <ul class="wealth-locked" :aria-label="`열면 나오는 풀이 ${locked.shown.length + locked.more}가지`">
        <li v-for="name in locked.shown" :key="name"><span>{{ name }}</span><b aria-label="가려짐">???</b></li>
        <li v-if="locked.more" class="wealth-locked-more">… 외 {{ locked.more }}가지</li>
      </ul>
      <p class="wealth-teaser">
        내 재물운과 {{ scores.palaces.title }}가 궁금하다면?
        <template v-if="hasAds && !unlocked">짧은 광고를 끝까지 보면 열려요.</template>
        <template v-else>자세히를 눌러 보세요.</template>
      </p>
    </template>
    <p v-if="notice" class="wealth-notice" role="status">{{ notice }}</p>

    <div v-if="opened" id="wealth-details">
      <p>{{ scores.wealth.intro.text }}</p>
      <ul class="wealth-parts">
        <li v-for="part in scores.wealth.parts" :key="part.key">
          <h4>{{ part.role }} · {{ part.name }} <span class="reading-band" :class="'reading-' + part.band">{{ part.bandLabel }}</span></h4>
          <p>{{ part.text }}</p>
          <p v-if="part.quote" class="reading-quote">
            <q lang="zh-Hant">{{ part.quote }}</q>
            <a :href="part.url" target="_blank" rel="noopener">{{ part.reference }}</a>
          </p>
        </li>
        <li v-if="scores.wealth.course">
          <h4>재물의 흐름 · 이마와 턱 <span class="reading-band">{{ scores.wealth.course.name }}</span></h4>
          <p>{{ scores.wealth.course.text }}</p>
          <p class="reading-quote">
            <q lang="zh-Hant">{{ scores.wealth.course.quote }}</q>
            <a :href="scores.wealth.course.url" target="_blank" rel="noopener">{{ scores.wealth.course.reference }}</a>
          </p>
        </li>
      </ul>

      <h4 class="palace-title">{{ scores.palaces.title }}</h4>
      <p>{{ scores.palaces.intro }}</p>
      <ul class="wealth-parts">
        <li v-for="item in scores.palaces.items" :key="item.key">
          <h4>{{ item.role }} · {{ item.name }} <span class="reading-band" :class="'reading-' + item.band">{{ item.bandLabel }}</span></h4>
          <p>{{ item.text }}</p>
          <p v-if="item.quote" class="reading-quote">
            <q lang="zh-Hant">{{ item.quote }}</q>
            <a :href="item.url" target="_blank" rel="noopener">{{ item.reference }}</a>
          </p>
          <p v-if="item.note && item.quote" class="palace-note">{{ item.note }}</p>
        </li>
      </ul>
      <details class="palace-excluded">
        <summary>사진으로는 볼 수 없는 궁 {{ scores.palaces.excluded.length }}가지</summary>
        <ul>
          <li v-for="item in scores.palaces.excluded" :key="item.name">{{ item.name }}: {{ item.reason }}</li>
        </ul>
      </details>
      <p class="wealth-note">{{ scores.wealth.note }}</p>
      <button class="wealth-more wealth-fold wealth-fold-end" aria-controls="wealth-details" aria-expanded="true" @click="fold">접기 ▴</button>
    </div>
  </section>
</template>
