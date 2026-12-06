// Remplace l'accent #0066FF par le bleu Apple #007AFF (visuel uniquement)
const fs = require('fs');
const files = [
  'frontend/src/pages/AdminDashboard.jsx',
  'frontend/src/pages/SettingsPage.jsx',
  'frontend/src/components/interactive/InteractiveHub.jsx',
  'frontend/src/components/admin/RevenueAnalyticsModal.jsx',
  'frontend/src/components/Footer.jsx',
];
let total = 0;
for (const f of files) {
  const p = __dirname + '/../' + f;
  let s = fs.readFileSync(p, 'utf8');
  const nU = (s.match(/0066FF/g) || []).length;
  const nL = (s.match(/0066ff/g) || []).length;
  s = s.replace(/0066FF/g, '007AFF').replace(/0066ff/g, '007aff');
  const nU2 = (s.match(/0052CC/g) || []).length;
  s = s.replace(/0052CC/g, '0055D4').replace(/0052cc/g, '0055d4');
  fs.writeFileSync(p, s);
  console.log(f, ': 0066FFx' + nU, '0052CCx' + nU2, '-> done');
  total += nU;
}
console.log('Total accent remplaces:', total);
