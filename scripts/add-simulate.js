// Ajoute onSimulate aux 3 PlanDetailModal de LandingPage
const fs = require('fs');
const p = __dirname + '/../frontend/src/pages/LandingPage.jsx';
let s = fs.readFileSync(p, 'utf8');
const before = s;
const close = 'onClose={() => setSelectedPlan(null)}';
const sim = "onSimulate={() => { document.getElementById('roi')?.scrollIntoView({ behavior: 'smooth' }); }}";
// 3 occurrences : remplacer chacune en insereant onSimulate juste apres onClose
s = s.split(close).join(close + '\n          ' + sim);
fs.writeFileSync(p, s);
console.log('occurrences onSimulate ajoutees:', (s.match(/onSimulate=/g) || []).length);
