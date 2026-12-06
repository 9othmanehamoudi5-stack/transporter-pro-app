// Option A : passe "verre Apple" sur les 3 gros fichiers.
// Remplace des classes de style uniquement (jamais de logique).
const fs = require('fs');
const files = [
  'frontend/src/pages/AdminDashboard.jsx',
  'frontend/src/pages/SettingsPage.jsx',
  'frontend/src/components/admin/RevenueAnalyticsModal.jsx',
];
const rules = [
  // Bordures grises dures -> separateur verre fin (blanc 8%)
  [/border-\[#3A3A3C\]/g, 'border-white/[0.08]'],
  // Fond surface grise -> surface verre translucide
  [/bg-\[#2C2C2E\](?!\/)/g, 'bg-white/[0.04] backdrop-blur-2xl'],
  // Coins des cartes -> 16px (Apple card)
  [/rounded-xl/g, 'rounded-2xl'],
];
for (const f of files) {
  const p = __dirname + '/../' + f;
  let s = fs.readFileSync(p, 'utf8');
  const before = s;
  for (const [re, rep] of rules) s = s.replace(re, rep);
  fs.writeFileSync(p, s);
  const changed = s !== before;
  console.log(f, changed ? '(verre applique)' : '(aucun changement)');
}
