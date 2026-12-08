// Fix avatars "logo" : meme couleur que la carte -> invisible.
// On passe sur un fond plus clair + liseré + lettre blanche grasse.
const fs = require('fs');
const fixes = [
  // 1) Carte chauffeur (AdminDashboard) : avatar 48px
  ['w-12 h-12 rounded-full bg-[#1C1C1E] border border-white/[0.08] shadow-lg shadow-black/40 flex items-center justify-center',
   'w-12 h-12 rounded-full bg-[#3A3A3C] border border-white/[0.18] flex items-center justify-center'],
  // lettre de l'avatar carte chauffeur
  ['<span className="text-lg font-medium">{driver.name?.[0]?.toUpperCase()}</span>',
   '<span className="text-lg font-bold text-white">{driver.name?.[0]?.toUpperCase()}</span>'],
  // 2) Avatar utilisateur sidebar (AdminDashboard) : avatar 40px
  ['w-10 h-10 rounded-full bg-[#1C1C1E] border border-white/[0.08] shadow-lg shadow-black/40 flex items-center justify-center shrink-0',
   'w-10 h-10 rounded-full bg-[#3A3A3C] border border-white/[0.18] flex items-center justify-center shrink-0'],
  ['<span className="text-sm font-medium">{user?.name?.[0]?.toUpperCase()}</span>',
   '<span className="text-sm font-bold text-white">{user?.name?.[0]?.toUpperCase()}</span>'],
  // 3) Petite pastille chauffeur dans le tableau livraisons
  ['w-6 h-6 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-[10px] font-bold text-zinc-300',
   'w-6 h-6 rounded-full bg-[#3A3A3C] border border-white/[0.15] flex items-center justify-center text-[10px] font-bold text-white'],
];
const files = [
  'frontend/src/pages/AdminDashboard.jsx',
  'frontend/src/pages/DriverDashboard.jsx',
];
for (const f of files) {
  const p = __dirname + '/../' + f;
  let s;
  try { s = fs.readFileSync(p, 'utf8'); } catch (e) { console.log(f, 'absent'); continue; }
  const before = s;
  let total = 0;
  for (const [a, b] of fixes) {
    const count = s.split(a).length - 1;
    s = s.split(a).join(b);
    total += count;
  }
  fs.writeFileSync(p, s);
  console.log(f.split('/').pop(), '->', total, 'remplacements');
}
