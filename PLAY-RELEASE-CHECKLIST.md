# LoanWise: Play release checklist (Capacitor)

## 0. Plans in this build
| Plan | Product ID | Price | Notes |
|---|---|---|---|
| Free | none | 0 | up to 2 active loans/EMIs, 1 credit card, EMI calculator, basic expenses, top insights, backup, PIN |
| Pro Monthly | `pro_monthly` | Rs 49 / month | subscription |
| Pro Yearly | `pro_yearly` | Rs 299 / year | shown as "MOST POPULAR", about Rs 25 / month |
| Pro Lifetime | `pro_lifetime` | Rs 799 one-time | shown as "BEST VALUE - ONE TIME" with a struck-through Rs 1,499 "Launch price" |
The 3-day free trial is inside the app (first launch). Do NOT add a Play free-trial offer.
If you change prices in Play Console the app shows Google's price automatically. To change the offline fallback text edit `fallbackPrices` in `www/lw-native.js`.

## 1. About the strike-through Rs 1,499 price (read this)
It is only honest if Rs 1,499 is a real price you will charge after launch. If you never plan to, a struck-through price is a misleading discount (Play policy on deceptive claims and India's consumer dark-pattern rules). Options: raise the lifetime price to Rs 1,499 after the launch period, or turn it off: set `showAnchor: false` in `www/lw-config.js`.

## 2. Build commands (Node 24+, JDK 21, Android Studio)
```
npm install
npm run sync            # builds www/index.html and runs: npx cap sync android
npm run open            # opens Android Studio
```
In Android Studio: Build > Generate Signed App Bundle / APK > Android App Bundle > choose your keystore > release > Finish.
Output: `android/app/build/outputs/bundle/release/app-release.aab`.
Or without Android Studio: `npm run bundle`, or run the GitHub workflow (see launch-kit/CLOUD-BUILD.md).
Before EVERY upload raise `versionCode` in `android/app/build.gradle` (`npm run bump -- 1.1.1`).
Keep `devMode: false` in `www/lw-config.js` for release.

## 3. Play Console products
1. Monetize > Products > Subscriptions: create `pro_monthly` (base plan monthly P1M, auto-renew, Rs 49) and `pro_yearly` (base plan yearly P1Y, auto-renew, Rs 299). No free-trial offers. Activate both.
2. Monetize > Products > In-app products: create `pro_lifetime` (Rs 799). Activate.
3. IDs must match exactly. Setup > License testing: add your Gmail.
4. Upload the AAB to Internal testing first. Billing only works for builds installed from a Play track.

## 4. Privacy policy and Data safety
- Host `docs/privacy-policy.html` (GitHub Pages /docs) and put the URL in `www/lw-native.js` (`privacyUrl`) and in Play Console.
- Data safety: collects no data, shares no data (purchases are handled by Google Play). Details are in `store-listing.md`.
- Financial features declaration: personal finance management, no loans offered.
- Target audience 18+. Ads: none.

## 5. Testing the Free and Pro states without paying
- Web preview: open `www/index.html?dev=1` (serve it, e.g. `npx serve www`). The Pro screen shows a "Developer: test plans" box: Free (trial over), Free trial, Monthly, Yearly, Lifetime. Purchase buttons simulate a purchase.
- Android test build: set `devMode: true` in `www/lw-config.js`, run `npm run sync`, build a DEBUG build. Never upload that to Play.
- Release builds have `devMode: false` and no `?dev=1` in the app, so Pro cannot be unlocked without paying.
- Pro state is stored in `localStorage` as `lwpro` (1) and `lwplan` (monthly/yearly/lifetime). In code use only `isPro()` (paid or trial), `isPaid()` (paid only) and `planType()`.

## 6. Launcher icon switching (Free teal owl, Pro gold owl)
How it works: two `<activity-alias>` entries in `AndroidManifest.xml` (`MainActivityFree` enabled, `MainActivityPro` disabled). `LauncherIconPlugin.java` enables the new alias first and then disables the old one, so there is never zero or two icons. `MainActivity` itself has no launcher filter.
Safe behaviour built in:
- The switch is applied only when the app goes to the background, never while the user is looking at it.
- `DONT_KILL_APP` is used so the app is not restarted.
- Users can turn it off: Pro screen > "Match my home-screen icon to my plan".
Known limits (Android itself, not a bug):
- Some launchers take a few seconds to refresh, and a few may drop a shortcut the user pinned to the home screen. The app tells users to drag it back from the app drawer.
- The Play Store listing icon and the in-app notification icon do not change. Only the home-screen icon and its label do.
- When a subscription expires the icon switches back to Free at the next background.
Test on a real phone: buy Pro (license tester), press Home, wait 5 seconds, check the icon and label read "LoanWise Pro"; cancel, expire, repeat. I could not compile or run the Java plugin here, so this is untested on a device. If the Gradle build shows an error in `LauncherIconPlugin.java`, send me the log.

## 7. Checklist before pressing "Start rollout"
- [ ] `devMode` false, versionCode raised, privacy URL real
- [ ] Prices and product IDs active in Play Console
- [ ] Free: add 2 loans, 3rd shows the paywall; add 1 card, 2nd shows the paywall
- [ ] Trial over: tapping any Pro tool shows the paywall with a tailored message
- [ ] Buy with a license tester: celebration screen, header "LoanWise Pro", gold logo, all tools open
- [ ] Restore purchases after reinstall; cancel and confirm it returns to Free after expiry
- [ ] Offline: app works; reminders, backup, PDF work
