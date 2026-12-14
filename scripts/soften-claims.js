// Phase 2 - adoucissement des promesses commerciales (3 rouges + 1)
// On ne change QUE le texte, pas la classe, pas la logique.
const fs = require('fs');
const p = 'frontend/src/pages/LandingPage.jsx';
let s = fs.readFileSync(p, 'utf8');

const reps = [
  // -80% : on adoucit en "jusqu'à" (bénéfice max, pas une garantie systématique)
  ['-80%</p>', 'Jusqu\u2019\u00e0 -80%</p>'],
  // 100% Conforme e-CMR -> e-CMR signes & horodatees (fact, pas promesse 100%)
  ['100%</p>\n            <p className="text-xs uppercase tracking-wider text-zinc-500 mt-1 font-bold">Conforme e-CMR l\u00e9gale</p>',
   'e-CMR</p>\n            <p className="text-xs uppercase tracking-wider text-zinc-500 mt-1 font-bold">Sign\u00e9es & horodat\u00e9es</p>'],
  // 100% conforme reglementation -> conforme (e-CMR & Factur-X)
  ['100% conforme \u00e0 la r\u00e9glementation transport</li>',
   'Conforme \u00e0 la r\u00e9glementation transport (e-CMR &amp; Factur-X)</li>'],
  // economies garanties -> estimees
  ['\u00c9conomies garanties avec Transporter-Pro',
   '\u00c9conomies estim\u00e9es avec Transporter-Pro']
];

let ok = 0;
for (const [from, to] of reps) {
  if (s.includes(from)) { s = s.replace(from, to); ok++; }
  else console.log('NON TROUVE :', from.slice(0, 50));
}
fs.writeFileSync(p, s);
console.log('remplacements ok :', ok, '/', reps.length);
// verification
console.log('reste 100% :', (s.match(/100%/g)||[]).length);
console.log('Jusqu\u2019\u00e0 -80% :', s.includes('Jusqu\u2019\u00e0 -80%'));
console.log('economies estimees :', s.includes('conomies estim\u00e9es'));
