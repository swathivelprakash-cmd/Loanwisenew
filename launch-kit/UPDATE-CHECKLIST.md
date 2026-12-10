# Update checklist (every release)

1. Edit `source/index.html` (and `www/lw-native.js` if native code changes).
2. Raise the version: `npm run bump -- 1.1.1` (versionCode +1 automatically).
3. `npm run web` and open `www/index.html` locally (or a test phone) to check the change.
4. Commit and push to GitHub. Run the **Build Play bundle (.aab)** workflow. Download the `.aab`.
5. Play Console > Production (or Internal testing first) > Create new release > upload `.aab`.
6. Write "What's new" (max 500 chars) > Review release > **Start rollout**. Choose staged rollout (10 to 20 percent) for risky changes.
7. Wait for review (hours to a few days). Watch Android vitals for crashes. Raise to 100 percent when stable.

## Rules that save you
- Same signing key and same `applicationId` (`com.gnms.loanwise360`) forever. Back up the `.jks` and passwords.
- Never reuse a versionCode; Play rejects it.
- Saved data format: if you change how loans are stored, keep old backups loading (add fields with defaults, do not rename).
- Billing product IDs (`pro_monthly`, `pro_yearly`, `pro_lifetime`) must never change.
- Website changes (docs/ folder) go live on GitHub push, no Play review.
- If you change what data the app collects or sends, update the privacy policy and the Play Data safety form first.

## Quick test before every release
- [ ] App opens, Overview loads with existing data (upgrade from the previous build, not just a fresh install)
- [ ] Add and edit a loan, mark an EMI paid
- [ ] Reminders still schedule; backup export and import work
- [ ] Pro screen shows prices; Restore purchases works
