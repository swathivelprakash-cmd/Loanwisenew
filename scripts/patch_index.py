"""Builds www/index.html from the original single-file app. Every edit asserts it matched exactly once."""
import re, sys
src = sys.argv[1]; out = sys.argv[2]
s = open(src, encoding='utf-8').read()

def sub1(a, b, count=1):
    global s
    n = s.count(a)
    assert n == count, f"expected {count} match(es), found {n}: {a[:70]!r}"
    s = s.replace(a, b)

# ---- 1. head: no CDN, no web manifest -------------------------------------------------
sub1('<link rel="manifest" href="manifest.webmanifest">', '')
sub1('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=Source+Serif+4:wght@500;600&display=swap">',
     '<link rel="stylesheet" href="fonts/fonts.css">')
sub1('padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);color-scheme:light}',
     'padding-top:max(env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px));padding-bottom:max(env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px));color-scheme:light}')

# ---- 1b. phone fix: the EMI calendar forced a 640px-wide grid, so Wed-Sat were off-screen on a 360px phone
sub1('</style>', '@media(max-width:760px){.cal{min-width:0;gap:2px}.dc{min-height:58px;padding:2px;font-size:10px}.ch{font-size:9px;padding:0 2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}}\n</style>')
i = s.index('<script>')
s = s[:i] + '<script src="lw-config.js"></script>\n<script src="lw-native.js"></script>\n' + s[i:]

# ---- 2. helpers placed just before dl() ----------------------------------------------
helpers = ("const isNat=()=>!!(window.LWNative&&LWNative.isNative);"
 "const notifOn=()=>{try{return isNat()?LWNative.notifGranted:Notification.permission==='granted'}catch(e){return false}};"
 "const lwNote=(t,o)=>{if(isNat())LWNative.now(t,o.body);else new Notification(t,o)};"
 # imported text is escaped so a shared backup can never inject markup (apostrophes/quotes included)
 "const lwClean=o=>typeof o==='string'?o.replace(/[<>\"']/g,c=>({'<':'&#60;','>':'&#62;','\"':'&#34;',\"'\":'&#39;'}[c])):Array.isArray(o)?o.map(lwClean):(o&&typeof o==='object')?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,lwClean(v)])):o;\n")
sub1('function dl(n,t,mime){try{', helpers + 'function dl(n,t,mime){if(isNat())return LWNative.saveText(n,t,mime);try{')

# ---- 3. imports go through lwClean ----------------------------------------------------
sub1('throw 0;S=t;save();draw()}', 'throw 0;S=lwClean(t);save();draw()}')
sub1('throw 0;S=t;S.incs=S.incs||[]', 'throw 0;S=lwClean(t);S.incs=S.incs||[]')


# ---- 3b. Erase all my data (Save & Load screen)
ERASE_BOX = """<div class="box"><b>Erase all my data</b><p class="m">Deletes every loan, card, expense, your PIN and your settings from this device. This cannot be undone, so save a backup first.</p><div class="row"><input id="ex1" placeholder="Type ERASE" autocomplete="off" style="max-width:180px"><button class="g" onclick="eraseAll()">Erase all my data</button></div></div>"""
ERASE_FN = """async function eraseAll(){if(($("#ex1").value||"").trim()!=="ERASE")return toast("Type ERASE to confirm.");try{localStorage.removeItem("lw");localStorage.removeItem("lwsec")}catch(e){}if(isNat())await LWNative.clearReminders();location.reload()}
"""
sub1('onclick="ldT()">Load from text</button></div></div>`}\n', 'onclick="ldT()">Load from text</button></div></div>' + ERASE_BOX + '`}\n' + ERASE_FN)

# ---- 4. notifications -----------------------------------------------------------------
sub1("if(Notification.permission!=='granted')return;const n=new Date()", "if(!notifOn())return;if(isNat())LWNative.schedule();const n=new Date()")
sub1("if((e.st!=='paid'&&[0,1,3,7].includes(df))||e.st==='over')", "if((!isNat()&&e.st!=='paid'&&[0,1,3,7].includes(df))||e.st==='over')")
sub1("new Notification('LoanWise: '+e.name,", "lwNote('LoanWise: '+e.name,")
sub1("new Notification('LoanWise: '+c.n+' limit '", "lwNote('LoanWise: '+c.n+' limit '")
sub1("function ntf(){try{", "function ntf(){if(isNat()){LWNative.askNotif().then(ok=>{if(ok)chk();draw()});return}try{")
n = s.count("Notification.permission!=='granted'?")
assert n == 2, n
s = s.replace("Notification.permission!=='granted'?", "!notifOn()?")
# reschedule reminders whenever data is saved
sub1("const save=()=>{try{localStorage.setItem('lw',JSON.stringify(S));SOK=1}catch(e){SOK=0}};",
     "const save=()=>{try{localStorage.setItem('lw',JSON.stringify(S));SOK=1}catch(e){SOK=0}if(isNat())LWNative.schedule()};")

# ---- 5. PDF report --------------------------------------------------------------------
sub1('onclick="window.print()">Print or save as PDF', 'onclick="pdfR()">Save as PDF')
pdf = ("function pdfR(){if(!isNat())return window.print();const D=debts();LWNative.reportPdf({title:'LoanWise - Debt statement',sub:'Prepared '+new Date().toLocaleDateString('en-IN')+' by LoanWise (GNMS Software Solutions)',"
 "tables:[{heading:'Debts',head:['Debt','Type','Outstanding','Rate %','EMI','Closes','Interest left'],rows:D.map(x=>{const r=sim([x],0,0,'av',false);return[x.name,x.kind,fmt(x.bal),x.rate,fmt(x.emi),r.never?'-':ds(addM(r.m)),fmt(r.ti)]})},"
 "{heading:'Payment history',head:['Date','Loan','Paid','Interest','Principal'],rows:hist().map(h=>[h[0],h[1],fmt(h[2]),fmt(h[3]),fmt(h[4])])}]})}\n")
sub1('function rp(){const D=debts();', pdf + 'function rp(){const D=debts();')

# ---- 6. screenshot reader: bundled, offline ------------------------------------------
a = s.index('function ocr(i){const f=i.files[0]')
b = s.index('function lmSave()')
s = s[:a] + s[b:]            # drop the dead first copy of ocr()
sub1("sc.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js'", "sc.src='vendor/tesseract/tesseract.min.js'")
sub1("say('The image reader is blocked in this view. Type the lines below, or open the app from GitHub Pages.')", "say('The image reader could not start. Type the lines below.')")
sub1("say('Starting the reader. The first time it downloads about 10 MB...')", "say('Starting the reader...')")
sub1("Tesseract.createWorker('eng',1,{logger:", "Tesseract.createWorker('eng',1,{workerPath:new URL('vendor/tesseract/worker.min.js',location.href).href,corePath:new URL('vendor/tesseract',location.href).href,langPath:new URL('vendor/tesseract',location.href).href,gzip:true,logger:")

# ---- 8. wording: this is no longer "a browser" ---------------------------------------
sub1('Your data lives only in this browser. Export a copy regularly.', 'Your data lives only on this device. Export a copy regularly.')
sub1('Auto-save is working in this browser.', 'Auto-save is working on this device.')
sub1("This view cannot store data, so nothing is auto-saved. Copy the backup text below and keep it, or open the app from GitHub Pages or a normal browser.", "This device could not save your data. Free some storage space, then export a backup now.")
sub1('It does not encrypt the data stored in your browser.', 'It does not encrypt the data stored on this device.')
sub1("Your data is stored only on this device, in the browser storage. ${BRAND.name} does not send your financial data to any server. When you use the optional screenshot reader, an open-source text recognition library is downloaded once from a public content network, and the image is processed on your device. Use Save and Load to keep a backup.",
     "Your data is stored only on this device. ${BRAND.name} does not send your financial data to any server. The optional screenshot reader works entirely on your device and nothing is uploaded. Use Save and Load to keep a backup. <a href=\"${LWNative.cfg.privacyUrl}\" target=\"_blank\" rel=\"noopener\">Read the full privacy policy</a>.")
sub1("support:''}", "support:'swathivelprakash@gmail.com'}")
sub1("${BRAND.support?'Contact: '+BRAND.support:'Please contact '+BRAND.co+' for support.'}", "${BRAND.support?'Contact: <a href=\"mailto:'+BRAND.support+'\">'+BRAND.support+'</a>':'Please contact '+BRAND.co+' for support.'}")

# ---- 9. bridge hook (replaces service worker registration) ---------------------------
sw = "try{if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}"
sub1(sw, "window.LW={fmt:n=>fmt(n),evs:(y,m)=>evs(y,m),view:()=>V,go:x=>go(x),draw:()=>draw(),toast:m=>toast(m),closePW:()=>closePW(),refreshPW:()=>refreshPW()};")

open(out, 'w', encoding='utf-8').write(s)
print('patched OK', len(s))
