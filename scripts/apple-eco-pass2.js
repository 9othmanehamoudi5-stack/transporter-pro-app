// Passe 2 : restes hex dans EcoScoresTab (charts Recharts + banniere)
const fs = require('fs');
const p = __dirname + '/../frontend/src/components/admin/EcoScoresTab.jsx';
let s = fs.readFileSync(p, 'utf8');
const before = s;

// Grilles/axes des charts : bordure dure -> liseré discret
s = s.split('stroke="#27272A"').join('stroke="rgba(255,255,255,0.10)"');
s = s.split("stroke: '#27272A'").join("stroke: 'rgba(255,255,255,0.10)'");
s = s.split("background: '#121216'").join("background: '#1C1C1E'");
s = s.split("border: '1px solid #27272A'").join("border: '1px solid rgba(255,255,255,0.08)'");
s = s.split("fill: '#121216'").join("fill: '#1C1C1E'");

// Bandeau RSE : gradient fintech lourd -> fond Apple plat
s = s.split('bg-gradient-to-r from-[#121216] via-[#16161D] to-[#121216] border border-[#27272A] rounded-2xl p-6 shadow-xl').join('bg-[#1C1C1E] border border-white/[0.08] rounded-2xl p-6');

// Luminces ambiantes (flous colorés) : reduites pour un look epure
s = s.split('w-96 h-32 bg-emerald-500/10 rounded-full blur-3xl').join('w-96 h-32 bg-emerald-500/[0.05] rounded-full blur-3xl');
s = s.split('w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl').join('w-80 h-80 bg-emerald-500/[0.04] rounded-full blur-3xl');
s = s.split('w-80 h-80 bg-blue-500/5 rounded-full blur-3xl').join('w-80 h-80 bg-blue-500/[0.04] rounded-full blur-3xl');

fs.writeFileSync(p, s);
console.log('passe 2 EcoScoresTab :', s !== before ? 'ok' : 'aucun changement');
