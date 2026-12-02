import apk from "@/assets/mobile/astelytics-id-apk.asset.json";

export const MOBILE_VERSION = "1.1.0";
/** APK served from the site's own CDN so downloads never depend on GitHub visibility. */
export const MOBILE_APK_PATH = apk.url;
export const MOBILE_APK_URL = `https://astelytics.com${apk.url}`;
