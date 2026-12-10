# LoanWise: complete upload setup (start here)

You do NOT need Android Studio or Medium. Everything is built free on GitHub. Follow the steps in order. Tick each box.

## A. Accounts you need
- [ ] Google Play developer account (one-time US$25): https://play.google.com/console
- [ ] GitHub account (free): https://github.com
- [ ] A computer with Java (only to make the signing key once). Install from https://adoptium.net (Temurin 21).

## B. Put the project on GitHub
1. Unzip `LoanWise-PlayStore-Package.zip`. You get a folder `loanwise-android`.
2. GitHub > New repository > name `loanwise` > **Public** (needed for free website hosting) > Create.
3. Upload the CONTENTS of `loanwise-android` to the repo (GitHub web: "uploading an existing file", drag all files and folders including the hidden `.github` folder; or use GitHub Desktop).
   Do NOT upload `android/keystore.properties` or any `.jks` file.

## C. Turn on the website (this gives you the Privacy Policy URL)
1. Repo > Settings > Pages > Source: Deploy from a branch > Branch `main`, folder `/docs` > Save.
2. After 1 to 2 minutes your site is live at `https://YOURNAME.github.io/loanwise/`.
3. Your privacy URL is `https://YOURNAME.github.io/loanwise/privacy-policy.html`. Open it in a browser to confirm it loads.
4. In the repo, edit `www/lw-native.js` and replace `https://YOUR-DOMAIN/privacy-policy.html` with that URL. Commit.

## D. Make your signing key (once only, then back it up forever)
Open a terminal and run:
```
keytool -genkeypair -v -keystore loanwise-upload.jks -alias loanwise -keyalg RSA -keysize 2048 -validity 10000
```
Choose a strong password and remember it. Save `loanwise-upload.jks` and the password in 2 safe places (Google Drive + pen drive). If you lose them you cannot update the app easily.
Convert it to text:
- Windows PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("loanwise-upload.jks")) | Set-Clipboard`
- Mac/Linux: `base64 -w0 loanwise-upload.jks`

## E. Add the secrets in GitHub
Repo > Settings > Secrets and variables > Actions > New repository secret. Add 4:
| Name | Value |
|---|---|
| UPLOAD_KEYSTORE_BASE64 | the long text from step D |
| KEYSTORE_PASSWORD | your keystore password |
| KEY_ALIAS | loanwise |
| KEY_PASSWORD | same password (if you pressed Enter for key password) |

## F. Build the .aab and .apk
1. Repo > Actions > "Build Play bundle (.aab) and APK" > Run workflow.
2. Wait about 10 to 15 minutes. Open the finished run, download **loanwise-release** (a zip).
3. Inside: `app-release.aab` (upload to Play) and `app-release.apk` (to install on your phone for a quick look).
4. If the run is red, open it, copy the error text and send it to me.
Note: the APK is for a quick look only. Purchases (Pro) work only when installed from Google Play.

## G. Create the app in Play Console
1. Create app: name `LoanWise: Debt & EMI Tracker`, language English (India), App, Free, accept declarations.
2. **Monetize > Products > Subscriptions**: 
   - ID `pro_monthly`, base plan monthly (1 month, auto-renew), price INR 49. Activate.
   - ID `pro_yearly`, base plan yearly (1 year, auto-renew), price INR 299. Activate. No free-trial offers.
3. **Monetize > Products > In-app products**: ID `pro_lifetime`, INR 799. Activate.
4. **Grow > Store presence > Main store listing**: copy text from `store-listing.md`. Upload from `store-assets/`: `icon-512.png`, `feature-graphic-1024x500.png`, and the 5 files in `phone-screenshots/`.
5. **Policy and programs > App content**: fill each form using the answers in `store-listing.md`
   (Privacy policy URL, Ads: No, App access: no login, Content rating, Target audience 18+, Data safety: no data collected, Financial features: personal finance management, no loans).
6. **Setup > License testing**: add your own Gmail.

## H. Upload and test
1. **Testing > Internal testing > Create release** > upload `app-release.aab` > Save > Roll out. Add your Gmail as tester, open the opt-in link on your phone, install from Play.
2. Run the checks in `RELEASE-GUIDE.md` section 5 (buy Pro with test account, reminders, PDF, backup).
3. If your account is a personal account created after 13 Nov 2023: **Testing > Closed testing**, add 15 to 20 testers (see `launch-kit/TESTER-KIT.md`). Keep them in for 14 days.
4. Then **Production > Create release**, upload the same or newer `.aab`, add "What's new" from `launch-kit/RELEASE-NOTES.md`, submit for review.

## I. Later updates
See `launch-kit/UPDATE-CHECKLIST.md`: `npm run bump -- 1.1.1`, push, run workflow, upload new `.aab`.

## What is where
| File / folder | Use |
|---|---|
| `store-listing.md` | text for Play listing and all declarations |
| `store-assets/` | icon, feature graphic, screenshots |
| `docs/` | website (privacy, terms, support) |
| `launch-kit/` | tester kit, release notes, update checklist, cloud build notes |
| `RELEASE-GUIDE.md` | detailed notes and the phone test checklist |
| `source/index.html` | your app (edit this) |
