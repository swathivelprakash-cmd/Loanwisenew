# LoanWise - Play Store release guide

This package wraps your web app in a native Android shell (Capacitor) so it can be uploaded to Google Play as an `.aab`. I could not build the `.aab` here (no Android SDK in my environment), so the build steps below are for your computer. Everything else was tested in a headless browser with a simulated Android layer.

## 0. Fix these two things first

1. **Host the privacy policy.** Upload `privacy-policy.html` to a public HTTPS address (GitHub Pages is free). Then replace `https://YOUR-DOMAIN/privacy-policy.html` in **`www/lw-native.js`** (the `privacyUrl` line) and paste the same URL in Play Console. Play rejects apps without a working policy URL.
2. **Check your developer account type.** If it is a *personal* account created after 13 Nov 2023, Google requires a closed test with at least 12 testers opted in for 14 continuous days before you can apply for production. Start recruiting testers the day you upload. Organization accounts are exempt.

## 1. One-time setup on your computer

- Node.js 24 or newer, JDK 21, Android Studio (installs the Android SDK; accept platform API 37 when asked).
- In this folder: `npm install`

## 2. Create your signing key (once, and back it up)

```
keytool -genkeypair -v -keystore loanwise-upload.jks -alias loanwise -keyalg RSA -keysize 2048 -validity 10000
```
Copy `android/keystore.properties.example` to `android/keystore.properties` and fill it in. Keep the `.jks` and passwords somewhere safe. In Play Console keep **Play App Signing** on (default), so this is only your upload key.

## 3. Build the bundle

```
npm run bundle
```
Output: `android/app/build/outputs/bundle/release/app-release.aab`.
(Or: `npm run sync`, `npm run open`, then in Android Studio use Build > Generate Signed App Bundle.)

Before **every** later upload, raise `versionCode` in `android/app/build.gradle` by 1.

To change the app, edit `source/index.html` (your original single file), then run `npm run sync`. `www/index.html` is generated from it.

## 4. Play Console setup

1. Create the app (name, default language, Free, app, accept declarations).
2. **Monetize > Products > Subscriptions**: create `pro_monthly` (base plan monthly, P1M, auto-renew, INR 49) and `pro_yearly` (base plan yearly, P1Y, auto-renew, INR 299). Do not add a free-trial offer; the app already gives a 3-day trial. **In-app products**: create `pro_lifetime` (INR 799). Activate all three. IDs must match exactly.
3. **Setup > License testing**: add your own Gmail so you can test purchases without being charged.
4. Main store listing: paste text from `store-listing.md`, upload everything in `store-assets/`.
5. Declarations: Data safety, Content rating, Target audience (18+), Ads (none), App access, Financial features. Answers are in `store-listing.md`.
6. Upload the `.aab` to **Internal testing** first. Billing only works for builds installed from a Play track (not sideloaded APKs).

## 5. Test on a real phone before promoting (I could not test these)

- [ ] First launch: trial banner says 3 days; Pro screen shows Play prices (not the grey fallback) and buttons are enabled.
- [ ] Buy monthly with a license-tester account; Pro unlocks immediately. Reinstall, tap **Restore purchases**; Pro returns.
- [ ] Cancel the subscription in Play, wait for expiry (test subscriptions renew every few minutes); Pro turns off after relaunch.
- [ ] Android 13+: **Enable reminders** shows the permission prompt; add an EMI due in 2 days and confirm a notification appears at about 9:00 (inexact, may be delayed a few minutes by battery saver).
- [ ] Export backup, CSV, Excel and PDF: the share sheet opens, the file saves, the PDF opens. Import the backup back in.
- [ ] PIN lock: set it, leave the app 1 minute, return, it asks for the PIN. Android Back button returns to Overview, then exits.
- [ ] Status bar icons are readable and nothing sits under the status or navigation bar (Android 15+ edge-to-edge). If the top bar overlaps the status area, tell me the device and I will adjust the safe-area CSS.
- [ ] Screenshot reader works in airplane mode.
- [ ] Turn off Wi-Fi and data: the whole app still works.

## 6. Known limits (decide if they matter to you)

- The PIN locks the screen but does not encrypt stored data (the policy says so honestly).
- The 3-day trial lives in local storage, so clearing app data or reinstalling restarts it. That is normal for a no-account app.
- Purchases are not verified on a server. Fine for a low-price app; add a validator later if abuse appears.
- "Excel" export is an HTML table saved as `.xls`; Excel opens it but may show a format warning.
- The recent-apps screen can show app content. A privacy-screen plugin can hide it if you want.
