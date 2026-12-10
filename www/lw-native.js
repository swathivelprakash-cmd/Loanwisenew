/* LoanWise - native bridge (Capacitor / Android).
   Loaded before the main app script. Everything degrades to a no-op in a normal browser.
   Public objects: window.LWNative (files, PDF, reminders) and window.LWBilling (plans, purchase, dev fallback, icon). */
(function () {
  'use strict';

  /* ---- CONFIG: edit these before release ------------------------------------------ */
  var UC = window.LW_CONFIG || {}; // see lw-config.js
  var CFG = {
    privacyUrl: 'https://swathivelprakash-cmd.github.io/Loanwisenew/privacy-policy.html', // MUST be your public hosted URL
    supportEmail: 'swathivelprakash@gmail.com',
    // Product IDs must match Play Console > Monetization exactly.
    ids: { monthly: 'pro_monthly', yearly: 'pro_yearly', lifetime: 'pro_lifetime' },
    // Shown only when Google Play prices cannot be fetched. Play's own price is used when available.
    fallbackPrices: { monthly: '\u20B949 / month', yearly: '\u20B9299 / year', lifetime: '\u20B9799 one-time' },
    fallbackNum: { monthly: 49, yearly: 299, lifetime: 799 },
    anchorLifetime: UC.anchorLifetime || 1499, // strike-through "launch price" anchor (INR)
    showAnchor: UC.showAnchor !== false,
    devMode: !!UC.devMode // true ONLY in test builds: lets you switch Free/Pro without paying
  };

  var C = window.Capacitor;
  var isNative = !!(C && C.isNativePlatform && C.isNativePlatform());

  function plug(name) {
    try { return (C.Plugins && C.Plugins[name]) || C.registerPlugin(name); } catch (e) { return null; }
  }
  // The main script exposes window.LW because its top-level let/const are not window properties.
  function H() { return window.LW || {}; }
  function toast(m) { try { H().toast(m); } catch (e) { /* ignore */ } }
  function redraw() { try { H().draw(); } catch (e) { /* ignore */ } }
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lset(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  function ldel(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  function devOK() { try { return CFG.devMode || /[?&]dev=1/.test(location.search); } catch (e) { return false; } }

  /* ---- Files: save + share (backup, CSV, Excel, PDF) ------------------------------ */
  function safeName(n) { return String(n || 'file').replace(/[^\w.\-]+/g, '_'); }

  function saveAndShare(name, data, encoding) {
    var FS = plug('Filesystem'), SH = plug('Share');
    if (!FS || !SH) { toast('Saving files is not available.'); return Promise.resolve(); }
    var opts = { path: safeName(name), data: data, directory: 'CACHE' };
    if (encoding) opts.encoding = encoding; // omit for base64 (binary) data
    return FS.writeFile(opts).then(function (r) {
      return SH.share({ title: name, url: r.uri, dialogTitle: 'Save or share ' + name });
    }).catch(function (e) {
      var msg = String((e && e.message) || e || '');
      if (/cancel/i.test(msg)) return; // user closed the share sheet
      toast('Could not save the file.');
    });
  }
  function saveText(name, text, mime) { return saveAndShare(name, text, 'utf8'); }

  /* ---- PDF report (jsPDF, bundled locally) ---------------------------------------- */
  function loadScript(src) {
    return new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s);
    });
  }
  function pdfText(s) { return String(s == null ? '' : s).replace(/\u20B9/g, 'Rs ').replace(/&#60;/g, '<').replace(/&#62;/g, '>').replace(/&#34;/g, '"').replace(/&#39;/g, "'"); }

  /* spec: {title, sub, tables:[{heading, head:[..], rows:[[..]]}]} */
  function reportPdf(spec) {
    var ready = window.jspdf ? Promise.resolve()
      : loadScript('vendor/jspdf/jspdf.umd.min.js').then(function () { return loadScript('vendor/jspdf/jspdf.plugin.autotable.min.js'); });
    return ready.then(function () {
      var doc = new window.jspdf.jsPDF({ unit: 'pt', format: 'a4' });
      doc.setFontSize(18); doc.text(pdfText(spec.title), 40, 48);
      doc.setFontSize(10); doc.setTextColor(100); doc.text(pdfText(spec.sub), 40, 66);
      var y = 84;
      spec.tables.forEach(function (t) {
        doc.setFontSize(12); doc.setTextColor(20); doc.text(pdfText(t.heading), 40, y + 12);
        doc.autoTable({
          startY: y + 20, head: [t.head.map(pdfText)], body: t.rows.map(function (r) { return r.map(pdfText); }),
          styles: { fontSize: 9 }, headStyles: { fillColor: [18, 51, 95] }, margin: { left: 40, right: 40 }
        });
        y = doc.lastAutoTable.finalY + 22;
      });
      doc.setFontSize(8); doc.setTextColor(120);
      doc.text('Figures are estimates based on the numbers you entered. Not financial advice.', 40, doc.internal.pageSize.getHeight() - 28);
      var b64 = doc.output('datauristring').split(',')[1];
      return saveAndShare('loanwise-report.pdf', b64, null);
    }).catch(function () { toast('Could not create the PDF.'); });
  }

  /* ---- Notifications --------------------------------------------------------------- */
  var notif = { granted: false };
  var LN = function () { return plug('LocalNotifications'); };

  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) | 0; } return Math.abs(h) % 2147483000 + 1; }

  function makeChannel() {
    var p = LN(); if (!p) return Promise.resolve();
    // visibility 0 = private: amounts are hidden on a locked screen
    return p.createChannel({ id: 'emi', name: 'EMI and card reminders', description: 'Due-date reminders', importance: 4, visibility: 0 }).catch(function () {});
  }
  function checkNotif() {
    var p = LN(); if (!isNative || !p) return Promise.resolve();
    return p.checkPermissions().then(function (r) { notif.granted = r.display === 'granted'; if (notif.granted) return makeChannel(); }).catch(function () {});
  }
  function askNotif() {
    var p = LN(); if (!p) return Promise.resolve(false);
    return p.requestPermissions().then(function (r) {
      notif.granted = r.display === 'granted';
      return notif.granted ? makeChannel().then(schedule).then(function () { return true; }) : false;
    }).catch(function () { return false; });
  }

  function buildReminders() {
    var now = new Date(), td = new Date(now.getFullYear(), now.getMonth(), now.getDate()), out = [];
    var list = [];
    for (var k = 0; k < 3; k++) { list = list.concat(H().evs(td.getFullYear(), td.getMonth() + k)); }
    var seen = {};
    list.forEach(function (e) {
      if (e.st === 'paid') return;
      [7, 3, 1, 0].forEach(function (b) {
        var at = new Date(e.d.getFullYear(), e.d.getMonth(), e.d.getDate() - b, 9, 0, 0);
        if (at <= now) return;
        var key = e.name + '|' + e.k + '|' + at.getTime();
        if (seen[key]) return; seen[key] = 1;
        out.push({
          id: hash(key), channelId: 'emi',
          title: 'LoanWise: ' + e.name,
          body: (b === 0 ? 'Due today ' : b === 1 ? 'Due tomorrow ' : 'Due in ' + b + ' days ') + H().fmt(e.amt),
          schedule: { at: at, allowWhileIdle: true }
        });
      });
    });
    out.sort(function (a, b) { return a.schedule.at - b.schedule.at; });
    return out.slice(0, 60);
  }

  var schedBusy = null;
  function schedule() {
    var p = LN();
    if (!isNative || !p || !notif.granted || !H().evs) return Promise.resolve();
    clearTimeout(schedBusy);
    return new Promise(function (ok) {
      schedBusy = setTimeout(function () {
        p.getPending().then(function (r) {
          var ids = (r.notifications || []).map(function (n) { return { id: n.id }; });
          return ids.length ? p.cancel({ notifications: ids }) : null;
        }).then(function () {
          var items = buildReminders();
          return items.length ? p.schedule({ notifications: items }) : null;
        }).catch(function () {}).then(ok);
      }, 1500);
    });
  }
  function clearReminders() {
    var p = LN(); if (!isNative || !p) return Promise.resolve();
    return p.getPending().then(function (r) {
      var ids = (r.notifications || []).map(function (x) { return { id: x.id }; });
      return ids.length ? p.cancel({ notifications: ids }) : null;
    }).catch(function () {});
  }
  function notifyNow(title, body) {
    var p = LN(); if (!p || !notif.granted) return;
    p.schedule({ notifications: [{ id: hash(title + body + Date.now()), channelId: 'emi', title: title, body: body, schedule: { at: new Date(Date.now() + 1500) } }] }).catch(function () {});
  }

  /* ---- Launcher icon (Free = teal owl, Pro = gold owl) ----------------------------- */
  // Android only allows this through two <activity-alias> entries (see AndroidManifest.xml). The change is
  // queued and applied when the app goes to the background, so the launcher never reloads under the user.
  var iconPending = false;
  function iconPref() { return ls('lwicon') !== 'off'; }
  function wantProIcon() { return iconPref() && ls('lwpro') === '1'; }
  function queueIcon() { if (isNative) iconPending = true; }
  function setIconPref(on) { lset('lwicon', on ? 'on' : 'off'); queueIcon(); redraw(); }
  function applyIcon() {
    var p = plug('LauncherIcon');
    if (!isNative || !p || !p.setIcon) return Promise.resolve();
    var want = wantProIcon() ? 'pro' : 'free';
    if (ls('lwicon_cur') === want) return Promise.resolve();
    return p.setIcon({ pro: want === 'pro' }).then(function () { lset('lwicon_cur', want); }).catch(function () {});
  }

  /* ---- Plan state + Google Play Billing (cordova-plugin-purchase) ------------------ */
  var bill = { ready: false, error: '' };
  var KEYS = ['lifetime', 'yearly', 'monthly']; // highest first

  function setPro(on, key) {
    try {
      var was = ls('lwpro') === '1', prev = ls('lwplan');
      if (on) { lset('lwpro', '1'); if (key) lset('lwplan', key); }
      else { ldel('lwpro'); ldel('lwplan'); }
      queueIcon();
      if (on && !was && window.lwGrantPro) window.lwGrantPro();
      else if (on !== was || (on && key && key !== prev)) redraw();
    } catch (e) { /* ignore */ }
  }
  function ownedKey() {
    var s = window.CdvPurchase && window.CdvPurchase.store; if (!s) return null;
    for (var i = 0; i < KEYS.length; i++) { if (s.owned(CFG.ids[KEYS[i]])) return KEYS[i]; }
    return null;
  }
  function devHold() { return devOK() && ls('lwdev') === '1'; }
  // Play is the source of truth once it has answered (receiptsReady). Until then, or if Play
  // cannot be reached (offline), the last known state is kept so a paying user is never locked out.
  function syncOwnership() {
    var k = ownedKey();
    if (k) setPro(true, k);
    else if (bill.ready && !devHold()) setPro(false);
  }

  function initBilling() {
    if (!isNative || !window.CdvPurchase) return;
    var CP = window.CdvPurchase, s = CP.store, PT = CP.ProductType, PL = CP.Platform.GOOGLE_PLAY;
    s.register([
      { id: CFG.ids.monthly, type: PT.PAID_SUBSCRIPTION, platform: PL },
      { id: CFG.ids.yearly, type: PT.PAID_SUBSCRIPTION, platform: PL },
      { id: CFG.ids.lifetime, type: PT.NON_CONSUMABLE, platform: PL }
    ]);
    s.when().approved(function (t) { t.finish(); }) // acknowledges the purchase (required within 3 days)
      .finished(function () { syncOwnership(); })
      .productUpdated(function () { if (H().view && H().view() === 'pro') redraw(); if (H().refreshPW) H().refreshPW(); })
      .receiptsReady(function () { bill.ready = true; syncOwnership(); });
    s.initialize([PL]).then(function (errs) {
      if (errs && errs.length) bill.error = errs[0].message || 'Billing unavailable';
      syncOwnership();
    }).catch(function (e) { bill.error = String((e && e.message) || e); });
  }

  function fmtMoney(n, cur) {
    try { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: cur || 'INR', maximumFractionDigits: 0 }).format(n); }
    catch (e) { return (cur || '\u20B9') + ' ' + Math.round(n); }
  }

  /* Rows for the paywall / Pro screen. Uses Google Play prices when available, else the fallback prices. */
  function plans() {
    var CP = window.CdvPurchase, s = CP && CP.store, paid = ls('lwpro') === '1', cur = ls('lwplan');
    function row(key, title, note) {
      var id = CFG.ids[key], price = CFG.fallbackPrices[key], currency = 'INR', micros = CFG.fallbackNum[key] * 1e6;
      var can = devOK(), owned = paid && cur === key;
      if (s) {
        var p = s.get(id, CP.Platform.GOOGLE_PLAY);
        if (p) {
          if (p.pricing && p.pricing.price) {
            price = p.pricing.price + (key === 'lifetime' ? ' one-time' : key === 'yearly' ? ' / year' : ' / month');
            if (p.pricing.priceMicros) micros = p.pricing.priceMicros;
            if (p.pricing.currency) currency = p.pricing.currency;
          }
          can = !!p.canPurchase || devOK();
          owned = owned || !!s.owned(id);
        }
      }
      var per = key === 'yearly' ? fmtMoney(micros / 1e6 / 12, currency) : '';
      var anchor = (key === 'lifetime' && CFG.showAnchor && currency === 'INR' && CFG.anchorLifetime > micros / 1e6) ? fmtMoney(CFG.anchorLifetime, 'INR') : '';
      return { key: key, id: id, title: title, note: note, price: price, perMonth: per, anchor: anchor, canBuy: can, owned: owned };
    }
    return [
      row('monthly', 'Pro Monthly', 'Renews monthly until you cancel.'),
      row('yearly', 'Pro Yearly', 'Renews yearly until you cancel.'),
      row('lifetime', 'Pro Lifetime', 'Pay once. No renewal.')
    ];
  }

  /* Dev / test fallback. Works only when devMode is on (test builds) or the page has ?dev=1.
     In release builds both are off, so nobody can unlock Pro without paying. */
  function devSet(mode) {
    if (!devOK()) return;
    if (mode === 'free') { ldel('lwpro'); ldel('lwplan'); lset('lwtrial', String(Date.now() - 10 * 864e5)); lset('lwdev', '1'); }
    else if (mode === 'trial') { ldel('lwpro'); ldel('lwplan'); lset('lwtrial', String(Date.now())); ldel('lwdev'); }
    else { lset('lwdev', '1'); setPro(true, mode); queueIcon(); return; }
    queueIcon(); redraw();
  }

  function purchase(key) {
    var CP = window.CdvPurchase, s = CP && CP.store;
    if (isNative && s) {
      var p = s.get(CFG.ids[key], CP.Platform.GOOGLE_PLAY), offer = p && p.getOffer();
      if (offer) {
        s.order(offer).then(function (err) {
          if (err && err.code !== CP.ErrorCode.PAYMENT_CANCELLED) toast(err.message || 'The purchase could not be completed.');
        });
        return;
      }
    }
    if (devOK()) { devSet(key); return; } // test fallback (never active in release builds)
    toast(isNative ? 'This option is not available right now. Check your connection and try again.' : 'Purchases work in the Google Play version of the app.');
  }
  function restore() {
    var s = window.CdvPurchase && window.CdvPurchase.store;
    if (isNative && s) { s.restorePurchases().then(function () { syncOwnership(); toast('Checked your Google Play purchases.'); }); return; }
    toast(devOK() ? 'Test mode: nothing to restore.' : 'Restore works in the Google Play version of the app.');
  }

  /* ---- Android back button + system bars + icon apply ------------------------------ */
  function initShell() {
    var App = plug('App');
    if (App && App.addListener) {
      App.addListener('backButton', function () {
        if (H().closePW && H().closePW()) return;
        var lk = document.getElementById('lk');
        if (lk && lk.className === 'on') { App.minimizeApp && App.minimizeApp(); return; }
        if (H().view && H().view() !== 'ov') { H().go('ov'); return; }
        App.exitApp();
      });
      App.addListener('appStateChange', function (st) {
        if (st && !st.isActive && iconPending) { iconPending = false; applyIcon(); }
      });
    }
    try { var SB = plug('SystemBars'); if (SB && SB.setStyle) SB.setStyle({ style: 'DARK' }); } catch (e) { /* ignore */ }
  }

  window.LWNative = {
    isNative: isNative, cfg: CFG,
    saveText: saveText, reportPdf: reportPdf,
    askNotif: askNotif, schedule: schedule, clearReminders: clearReminders, now: notifyNow,
    get notifGranted() { return notif.granted; },
    plans: plans, purchase: purchase, restore: restore,
    get billingError() { return bill.error; }
  };
  window.LWBilling = {
    plans: plans, purchase: purchase, restore: restore,
    dev: { enabled: devOK, set: devSet },
    icon: { pref: iconPref, setPref: setIconPref, queue: queueIcon, available: function () { return isNative && !!plug('LauncherIcon'); } },
    get error() { return bill.error; }
  };

  if (isNative) {
    // Cordova plugins (Play Billing) may be ready before or after this script runs, so try several times.
    var billingStarted = false;
    var tryBilling = function () { if (!billingStarted && window.CdvPurchase) { billingStarted = true; initBilling(); } };
    tryBilling();
    document.addEventListener('deviceready', tryBilling, false);
    setTimeout(tryBilling, 1500); setTimeout(tryBilling, 4000);
    initShell();
    queueIcon();
    checkNotif().then(function () { redraw(); schedule(); });
  }
})();
