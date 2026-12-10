/* LoanWise runtime config. Release builds must keep devMode false. */
window.LW_CONFIG = {
  devMode: false,        // true ONLY for test builds: shows the Free/Pro test switcher and allows simulated purchases
  showAnchor: true,      // show the strike-through price on the Lifetime plan (see note in PLAY-RELEASE-CHECKLIST.md)
  anchorLifetime: 1499   // anchor price in INR
};
