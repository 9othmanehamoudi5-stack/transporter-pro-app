// Eco-scores + Cartes chauffeurs -> palette Apple epuree (visuel uniquement)
const fs = require('fs');
const files = [
  'frontend/src/components/admin/EcoScoresTab.jsx',
  'frontend/src/pages/DriverDashboard.jsx',
];
const pairs = [
  // Fonds -> surface Apple
  ['bg-[#121216]', 'bg-[#1C1C1E]'],
  ['bg-[#0A0A0B]', 'bg-[#1C1C1E]'],
  // Secondaire -> Apple secondary
  ['bg-[#1A1A20]', 'bg-[#2C2C2E]'],
  ['bg-[#16161D]', 'bg-[#1C1C1E]'],
  // Bordures dures -> liseres fins blancs
  ['border-[#27272A]', 'border-white/[0.08]'],
  ['divide-[#27272A]', 'divide-white/[0.06]'],
  // Barres de progression
  ['bg-[#1F1F24]', 'bg-white/[0.06]'],
  ['bg-[#1F1F26]', 'bg-white/[0.06]'],
];
for (const f of files) {
  const p = __dirname + '/../' + f;
  let s = fs.readFileSync(p, 'utf8');
  const before = s;
  let total = 0;
  for (const [a, b] of pairs) {
    const re = new RegExp(a.replace(/[[]/g, '\\[').replace(/\[/g, '\\[').replace(/\[/g, '\\['), 'g');
    // remplacement simple (classes tailwind litterales)
    const count = s.split(a).length - 1;
    s = s.split(a).join(b);
    total += count;
  }
  fs.writeFileSync(p, s);
  console.log(f.split('/').pop(), ':', total, 'remplacements');
}
