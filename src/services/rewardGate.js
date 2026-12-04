// Opens the detailed wealth reading and the twelve-palace fortunes.
// The plan is to show a rewarded ad here inside the store app. There is no ad SDK in the app yet,
// so for now the details open at once. When the SDK is added, show the ad in unlockDetails and
// resolve true only after the reward is earned; set rewardRequired so the button says what to expect.
export const rewardRequired = false

export async function unlockDetails() {
  return true
}
