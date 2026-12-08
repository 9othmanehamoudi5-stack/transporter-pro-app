// Scan des classes de fond/bordure/texte utilisees dans le code (pour le mode clair)
const fs = require('fs');
const path = require('path');
const counts = { bg: {}, border: {}, text: {}, ring: {} };
function scan(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    const st = fs.statSync(p);
    if (st.isDirectory()) { if (f !== 'node_modules') scan(p); continue; }
    if (!/\.(jsx|js|css)$/.test(f)) continue;
    const s = fs.readFileSync(p, 'utf8');
    for (const m of s.matchAll(/bg-(?:\[[^\]]+\]|white(?:\/\[[^\]]+\])?|black(?:\/\[[^\]]+\])?|zinc-\d+(?:\/\d+)?|emerald-\d+(?:\/\d+)?|amber-\d+(?:\/\d+)?)\b/g)) counts.bg[m[0]] = (counts.bg[m[0]] || 0) + 1;
    for (const m of s.matchAll(/border-(?:\[[^\]]+\]|white(?:\/\[[^\]]+\])?|zinc-\d+(?:\/\d+)?)\b/g)) counts.border[m[0]] = (counts.border[m[0]] || 0) + 1;
    for (const m of s.matchAll(/text-(?:\[[^\]]+\]|white|zinc-\d+|black)\b/g)) counts.text[m[0]] = (counts.text[m[0]] || 0) + 1;
    for (const m of s.matchAll(/ring-offset-\[[^\]]+\]/g)) counts.ring[m[0]] = (counts.ring[m[0]] || 0) + 1;
  }
}
scan(__dirname + '/../frontend/src');
const show = (o, filter) => Object.entries(o).filter(([k]) => filter(k)).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, v]) => k + ' x' + v).join('  |  ');
console.log('FONDS :\n' + show(counts.bg, k => true));
console.log('\nBORDURES :\n' + show(counts.border, k => k.includes('white') || k.includes('[#')));
console.log('\nTEXTES :\n' + show(counts.text, k => k.includes('white') || k.includes('[#F') || k.includes('[#C') || k.includes('[#E')));
console.log('\nRING OFFSET :\n' + show(counts.ring, k => true));
