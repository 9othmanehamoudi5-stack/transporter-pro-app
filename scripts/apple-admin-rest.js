// Passe dashboard admin : ancienne palette -> Apple epuree (visuel uniquement)
const fs = require('fs');
const files = [
  'frontend/src/components/admin/DamageReportCard.jsx',
  'frontend/src/components/admin/DashboardForms.jsx',
  'frontend/src/components/admin/DashboardHelpers.jsx',
  'frontend/src/components/admin/InspectionsTab.jsx',
  'frontend/src/components/admin/RevenueAnalyticsModal.jsx',
];
const pairs = [
  ['bg-[#121216]', 'bg-[#1C1C1E]'],
  ['bg-[#0A0A0B]', 'bg-[#1C1C1E]'],
  ['bg-[#1A1A20]', 'bg-[#2C2C2E]'],
  ['bg-[#16161D]', 'bg-[#1C1C1E]'],
  ['border-[#27272A]', 'border-white/[0.08]'],
  ['divide-[#27272A]', 'divide-white/[0.06]'],
];
for (const f of files) {
  const p = __dirname + '/../' + f;
  let s = fs.readFileSync(p, 'utf8');
  let total = 0;
  for (const [a, b] of pairs) {
    const count = s.split(a).length - 1;
    s = s.split(a).join(b);
    total += count;
  }
  fs.writeFileSync(p, s);
  console.log(f.split('/').pop(), ':', total, 'remplacements');
}
