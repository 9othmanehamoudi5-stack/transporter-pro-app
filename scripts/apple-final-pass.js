// Fin de la passe Apple : tableau telemetrie (hover) + KPI cash-flow (gradients)
const fs = require('fs');

// 1) EcoScoresTab : hover du tableau sur ancienne couleur
let p = __dirname + '/../frontend/src/components/admin/EcoScoresTab.jsx';
let s = fs.readFileSync(p, 'utf8');
const b1 = s;
s = s.split('hover:bg-[#1A1A22]/60').join('hover:bg-[#2C2C2E]/60');
fs.writeFileSync(p, s);
console.log('EcoScoresTab hover :', s !== b1 ? 'ok' : 'rien');

// 2) RevenueAnalyticsModal : 4 cartes KPI en gradient flashy -> cartes plates Apple
p = __dirname + '/../frontend/src/components/admin/RevenueAnalyticsModal.jsx';
s = fs.readFileSync(p, 'utf8');
const b2 = s;
let total = 0;
for (const color of ['emerald', 'amber', 'blue', 'purple']) {
  const old = `bg-gradient-to-br from-${color}-500/10 via-[#2C2C2E] to-[#121216] border border-${color}-500/20`;
  const neu = `bg-[#1C1C1E] border border-${color}-500/25 hover:border-${color}-500/40 transition-colors`;
  const c = s.split(old).length - 1;
  s = s.split(old).join(neu);
  total += c;
}
// restes hex anciens eventuels
s = s.split('to-[#121216]').join('');
fs.writeFileSync(p, s);
console.log('RevenueAnalyticsModal KPI :', total, 'cartes converties');
