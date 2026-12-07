// True inside the store app (Capacitor's native WebView), false on the website.
// These are the same signals @capacitor/core uses: the bridge objects that the native shell injects before
// any page script runs. `Capacitor.isNativePlatform` cannot be used here because @capacitor/core adds it,
// and that library is only loaded after this check says we are in the app.
export function isStoreApp(win) {
  return Boolean(win?.androidBridge || win?.webkit?.messageHandlers?.bridge || win?.Capacitor?.isNativePlatform?.())
}

// The store listing for the phone this page runs on, or null when that phone has no public listing.
// `stores` is { android, ios }, each { label, url } or null. Desktop has no app to install.
export function storeFor(agent, stores) {
  return /Android/i.test(agent) ? stores.android : /iPhone|iPad|iPod/.test(agent) ? stores.ios : null
}

// What a shared image tells people to search for. An image carries no link, so it names the stores.
export function storeSearchLabel(stores, appName) {
  const names = [stores.ios && 'App Store', stores.android && 'Google Play'].filter(Boolean)
  return names.length ? `${names.join(' · ')}에서 ‘${appName}’ 검색` : null
}
