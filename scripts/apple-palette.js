// Palette Apple Dark: applique les codes couleur Apple sur les fichiers cibles.
// Remplace UNIQUEMENT des classes de couleur dans le CSS/className, jamais la logique.
const fs = require('fs');
const files = [
  'frontend/src/pages/AdminDashboard.jsx',
  'frontend/src/pages/SettingsPage.jsx',
  'frontend/src/components/interactive/InteractiveHub.jsx',
  'frontend/src/components/admin/RevenueAnalyticsModal.jsx',
  'frontend/src/components/ObjectDrawer.jsx', // si present
  'frontend/src/components/interactive/ObjectDrawer.jsx',
];
const existing = files.filter(f => fs.existsSync(__dirname + '/../' + f));
// Remplacements (ordre importe): surfaces secondaires d'abord, puis principales
const map = [
  ['#0A0A0B', '#000000'],  // fond principal -> noir pur Apple
  ['#0E0E11', '#1C1C1E'],  // surface -> Apple surface
  ['#121214', '#1C1C1E'],
  ['#141418', '#1C1C1E'],
  ['#141419', '#1C1C1E'],
  ['#16161B', '#2C2C2E'],
  ['#18181B', '#2C2C2E'],
  ['#18181E', '#2C2C2E'],
  ['#1A1A1E', '#2C2C2E'],
  ['#1A1A22', '#2C2C2E'],
  ['#1A1A24', '#2C2C2E'],
  ['#27272A', '#3A3A3C'],  // bordures dures -> Apple gray 4
];
for (const f of existing) {
  const p = __dirname + '/../' + f;
  let s = fs.readFileSync(p, 'utf8');
  const before = s;
  for (const [a, b] of map) s = s.split(a).join(b);
  if (s !== before) { fs.writeFileSync(p, s); console.log('palette:', f); }
  else console.log('no change:', f);
}
