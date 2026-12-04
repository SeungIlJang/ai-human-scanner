import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js'
import './style.css'
import { isStoreApp } from './utils/platform.js'
import { loadVersion } from './stores/update.js'

const inStoreApp = isStoreApp(window)

// The home screen shows which bundle is running, on the website and in the app alike.
const version = loadVersion()

if (inStoreApp) {
  // The store app updates its bundle over the air. It records every outcome for the home screen.
  Promise.all([import('./services/liveUpdate.js'), version]).then(([{ startLiveUpdate }, own]) => startLiveUpdate(own)).catch(() => {})
} else if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  // The web app caches itself with a service worker. The store app must not, or it would keep serving an old bundle.
  window.addEventListener('load', () => navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL }).catch(() => {}))
}
createApp(App).use(router).mount('#app')
