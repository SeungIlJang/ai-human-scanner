<script setup>
import { computed } from 'vue'
import { update } from '../stores/update.js'
import { updateNote, versionLabel } from '../utils/liveUpdate.js'

// The running version, and in the store app where its over-the-air update stands.
const label = computed(() => versionLabel(update))
const note = computed(() => updateNote(update))
</script>

<template>
  <p v-if="label" class="version-line">
    {{ label }}<template v-if="note"> · <span :class="{ 'version-problem': update.status === 'failed' || update.status === 'blocked' }">{{ note }}</span></template>
  </p>
</template>

<style scoped>
.version-line{margin:12px auto 0;color:#7e9aa8;font-size:11px;line-height:1.5;text-align:center;word-break:keep-all;overflow-wrap:anywhere}
.version-problem{color:#ffb86b}
</style>
