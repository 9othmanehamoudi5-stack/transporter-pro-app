// Scan des fichiers dashboard sur l'ancienne palette (pre-Apple)
const fs = require('fs');
const path = require('path');
const keys = ['#121216', '#1A1A20', '#27272A', '#1F1F24', '#1F1F26', '#16161D', '#0A0A0B', '#1C1C1E', '#2C2C2E'];
function scan(dir, out) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    const st = fs.statSync(p);
    if (st.isDirectory()) { if (f !== 'node_modules') scan(p, out); continue; }
    if (!/\.(jsx|js)$/.test(f)) continue;
    const s = fs.readFileSync(p, 'utf8');
    const counts = {};
    for (const k of keys) {
      const m = s.split(k).length - 1;
      if (m > 0) counts[k] = m;
    }
    if (Object.keys(counts).length) out.push({ file: p.replace(/\\/g, '/'), counts });
  }
}
const out = [];
scan(__dirname + '/../frontend/src/components/admin', out);
scan(__dirname + '/../frontend/src/components', out);
scan(__dirname + '/../frontend/src/pages', out);
for (const o of out) console.log(o.file + '  ' + JSON.stringify(o.counts));
if (!out.length) console.log('(aucun fichier ne contient la palette cible)');
