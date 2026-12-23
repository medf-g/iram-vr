// lib/iram/pi-ads.ts
export async function showPiInterstitialAd(): Promise<boolean> {
  try {
    const Pi = (window as any).Pi;
    if (!Pi?.Ads) return false;

    const isReady = await Pi.Ads.isAdReady("interstitial");
    if (!isReady.ready) {
      await Pi.Ads.requestAd("interstitial");
    }

    const res = await Pi.Ads.showAd("interstitial");
    return res?.result === "AD_CLOSED";
  } catch (error) {
    console.warn("Pi Ad skipped:", error);
    return false;
  }
}

export async function showPiRewardedAd(): Promise<boolean> {
  try {
    const Pi = (window as any).Pi;
    if (!Pi?.Ads) return false;

    const isReady = await Pi.Ads.isAdReady("rewarded");
    if (!isReady.ready) {
      await Pi.Ads.requestAd("rewarded");
    }

    const res = await Pi.Ads.showAd("rewarded");
    return res?.result === "AD_REWARDED";
  } catch (error) {
    console.warn("Pi Rewarded Ad skipped:", error);
    return false;
  }
}
