// Option A v2 : contraste VISIBLE (Apple dark real : bg noir pur, surfaces #1C1C1E)
const fs = require('fs');
const files = [
  'frontend/src/pages/AdminDashboard.jsx',
  'frontend/src/pages/SettingsPage.jsx',
  'frontend/src/components/admin/RevenueAnalyticsModal.jsx',
  'frontend/src/components/interactive/ObjectDrawer.jsx',
  'frontend/src/components/ui/card.jsx',
];
// 1) Surfaces translucides invisibles -> surface Apple visible #1C1C1E + liseré
let nGlass = 0, nBg = 0;
for (const f of files) {
  const p = __dirname + '/../' + f;
  let s = fs.readFileSync(p, 'utf8');
  const b1 = s;
  s = s.replace(/bg-white\/\[0\.04\] backdrop-blur-2xl/g, 'bg-[#1C1C1E] border border-white/[0.08] shadow-lg shadow-black/40');
  nGlass += (b1.match(/bg-white\/\[0\.04\] backdrop-blur-2xl/g) || []).length;
  const b2 = s;
  // 2) Fond noir pur sur le contenu principal (deja #000000 via palette) -> garde
  // 3) Sidebar / header : fond verre visible
  s = s.replace(/bg-\[#000000\] border-r border-white\/\[0\.08\]/g, 'bg-[#1C1C1E]/80 backdrop-blur-2xl border-r border-white/[0.08]');
  s = s.replace(/bg-\[#000000\] border-t border-white\/\[0\.08\]/g, 'bg-[#1C1C1E]/80 backdrop-blur-2xl border-t border-white/[0.08]');
  nBg += (b2.match(/bg-\[#000000\] border-[rt] border-white/g) || []).length;
  fs.writeFileSync(p, s);
  console.log(f, 'verre invisible->visible:', (b1.match(/bg-white\/\[0\.04\] backdrop-blur-2xl/g) || []).length);
}
console.log('Total conversions:', nGlass);
