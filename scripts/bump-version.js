// Usage: npm run bump -- 1.1.1   (raises versionCode by 1 and sets versionName; also updates BRAND.ver in source/index.html)
const fs = require('fs');
const name = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(name || '')) { console.error('Give a version like 1.1.1'); process.exit(1); }
const g = 'android/app/build.gradle';
let s = fs.readFileSync(g, 'utf8');
const m = s.match(/versionCode (\d+)/);
if (!m) { console.error('versionCode not found'); process.exit(1); }
const code = +m[1] + 1;
s = s.replace(/versionCode \d+/, 'versionCode ' + code).replace(/versionName "[^"]*"/, 'versionName "' + name + '"');
fs.writeFileSync(g, s);
const h = 'source/index.html';
let t = fs.readFileSync(h, 'utf8');
t = t.replace(/\bver:'[^']*'/, "ver:'" + name + "'");
fs.writeFileSync(h, t);
console.log('versionCode ->', code, '| versionName ->', name);
