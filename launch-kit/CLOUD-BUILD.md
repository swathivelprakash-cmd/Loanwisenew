# Build the .aab without Android Studio (GitHub, free)

1. Create a private GitHub repo and push this whole folder to it.
2. Make your upload key once (any computer with Java): `keytool -genkeypair -v -keystore loanwise-upload.jks -alias loanwise -keyalg RSA -keysize 2048 -validity 10000`. Back the file up.
3. Convert it: Mac/Linux `base64 -w0 loanwise-upload.jks`, Windows PowerShell `[Convert]::ToBase64String([IO.File]::ReadAllBytes("loanwise-upload.jks"))`.
4. Repo > Settings > Secrets and variables > Actions, add: `UPLOAD_KEYSTORE_BASE64` (the text from step 3), `KEYSTORE_PASSWORD`, `KEY_ALIAS` (loanwise), `KEY_PASSWORD`.
5. Actions tab > "Build Play bundle (.aab)" > Run workflow. Download `loanwise-release` (contains the .aab and a test .apk) and upload the `.aab` to Play Console.
6. Website: Settings > Pages > Deploy from branch > main, folder `/docs`. Your privacy URL becomes `https://USERNAME.github.io/REPO/privacy-policy.html` (repo must be public for free Pages, or use a separate public repo containing only `docs/`).
7. Raise `versionCode` in `android/app/build.gradle` before every new upload.
If the build fails on an SDK or license message, paste the log to me and I will adjust the workflow.
