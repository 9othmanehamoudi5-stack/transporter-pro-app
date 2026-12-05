// Scan: detecte tout fichier src utilisant t('...') sans declaration de t (useI18n/param)
const fs = require('fs');
const path = require('path');
const root = __dirname + '/../frontend/src';
let found = [];
function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const fp = path.join(dir, f);
    const st = fs.statSync(fp);
    if (st.isDirectory()) { if (f !== 'node_modules') walk(fp); continue; }
    if (!/\.(jsx?|ts)$/.test(f)) continue;
    const s = fs.readFileSync(fp, 'utf8');
    const usesT = /\bt\(\s*['"`]/.test(s);
    if (!usesT) continue;
    // "declare" t: import de useI18n, destructuring { t, }, ou parametre (t)
    const hasHook = /useI18n\(\)/.test(s) || /\bt\s*[,}=]/.test(s) || /\{[^}]t[^}]*\}\s*=/.test(s);
    if (!hasHook) found.push(fp.replace(root + path.sep, ''));
  }
}
walk(root);
console.log(found.length ? 'FICHIERS A VERIFIER:\n' + found.join('\n') : 'OK - aucun fichier utilise t() sans declaration');
