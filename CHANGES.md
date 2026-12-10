# What was wrong with the original, and what changed

## Blocking problems (Play would reject or the app would break)
| Problem in the upload | Fix |
|---|---|
| A website, not an installable Android app (no package, no `.aab`, missing `manifest.webmanifest` and `sw.js`) | Capacitor Android project, target API 37 (Play requires API 36+ for new apps). |
| `LWBilling` did not exist: the Unlock Pro button only showed "not connected", and Pro never ended | Real Google Play Billing (monthly, yearly, lifetime), restore, Play as source of truth, plan prices from Play. |
| No price, period or renewal disclosure before purchase | Pro screen now shows all three plans, renewal terms, manage-subscription link, privacy link. |
| Listing promised "free trial" on the Play offers while the app already gave its own 3-day trial (a 6-day double trial) | One trial only: the in-app one. Listing and Play product setup updated. |
| Reminders only worked while the app was open (browser Notification API) | Scheduled local notifications for 7, 3, 1 and 0 days before each due date. |
| Downloads and "Print to PDF" do nothing inside an Android WebView | Native save and share sheet; real PDF generation (jsPDF, bundled). |
| Google Fonts and the Tesseract CDN were loaded at runtime, contradicting "nothing leaves the device" and the Data safety answers | All fonts and the OCR engine are bundled. The app makes zero network requests of its own. Policy updated. |
| Android auto-backup would have copied app data (including PIN hash) to Google Drive | `allowBackup=false` plus data-extraction rules. |

## Quality and security fixes
- Backup import now escapes `< > " '` so a shared backup file cannot inject script into the app.
- EMI calendar forced a 640px grid, hiding Wed to Sat on phones. Now fits 360px screens.
- Removed the duplicate (dead) `ocr()` function and the service worker registration.
- Removed the restricted `SCHEDULE_EXACT_ALARM` permission the plugin adds (reminders do not need it).
- Android Back button, dark status-bar icons, dark splash screen, safe-area handling, debugging disabled in release.
- Wording changed from "browser" to "device"; support email and privacy link added to About.

## Listing and policy corrections
- Free/Pro lists did not match the code (gold loans, hand loans, expenses, net worth, income plan are Pro). Listing now matches.
- Net-revenue line said "67 per year" for the monthly plan; it is 67.15 per month.
- Policy: removed CDN section (no longer true), added reminders, backups/share sheet, Play Billing, adult-only audience (18+), rights section.

## Update: rename and new sidebar
- App renamed from "LoanWise 360" to **LoanWise**. Paid members (active subscription or lifetime) see **LoanWise Pro** in the sidebar header, the page title and the Pro card. Trial users still see LoanWise.
- Play Store name is now "LoanWise: Debt Tracker". Android app name, website, policy, terms and guides updated.
- Sidebar redesigned to the "basic sidebar" style: rounded card, avatar header with "Welcome back!", round collapse button, working search box, section pills, Go Pro card (trial days left and Upgrade button), profile footer. Light and dark themes both supported.

## Update: new logo
- Your owl logo is now the Play Store icon (`store-assets/icon-512.png`), the Android launcher icon (square, round and adaptive versions), the sidebar avatar, the website logo and the feature graphic.
- Free users see the teal logo in the app; paid members see the gold **LoanWise Pro** logo. Play allows only one store icon, so the launcher and Play Store icon is the teal one. `icon-512-pro-reference.png` is the gold version for your own use.
- The logo image you supplied is about 300 px wide, so the 512 px icon is upscaled and slightly soft. If you have the original at 1024 x 1024 (square, no rounded corners, no shadow), send it and I will rebuild every icon sharply.

## Update: pricing, freemium limits and paywall
- New prices: Monthly Rs 49, Yearly Rs 299 (MOST POPULAR, about Rs 25/month), Lifetime Rs 799 (BEST VALUE, struck-through Rs 1,499 launch price, can be switched off).
- Free plan now limited to 2 active loans/EMIs and 1 credit card. Pro screens are gated; Card Manager and basic Expenses are now free. Free users see the top 2 insights and a locked teaser for the rest.
- Contextual paywall (dark navy and gold) opens when a Pro tool is tapped or a limit is hit, with a tailored message (for example interest and months saved in the Fast Closure Simulator). A celebration screen appears after upgrading.
- `LWBilling` service (Google Play in Android, test fallback with `?dev=1` or `devMode`). Plan stored as `lwpro` and `lwplan`. Test fallback is off in release builds.
- Launcher icon switching with `activity-alias` and a small native plugin; applied when the app goes to the background, user can turn it off.
- Existing users who already have more than 2 loans keep their data. They simply cannot add more until they upgrade.
