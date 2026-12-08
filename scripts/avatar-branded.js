// Avatars "logo" -> traitement net & marque : halo bleu + fond contrasté (visuel uniquement)
const fs = require('fs');
const p = __dirname + '/../frontend/src/pages/AdminDashboard.jsx';
let s = fs.readFileSync(p, 'utf8');
const before = s;

// 1) Carte chauffeur (48px) : halo bleu distinctif + fond contraste
s = s.split(
  '<div className="w-12 h-12 rounded-full bg-[#48484A] border-2 border-white/20 flex items-center justify-center shadow-md shadow-black/30">'
).join(
  '<div className="w-12 h-12 rounded-full bg-[#48484A] ring-2 ring-[#007AFF]/50 ring-offset-2 ring-offset-[#1C1C1E] border border-white/15 flex items-center justify-center shadow-md shadow-black/40">'
);

// 2) Avatar utilisateur sidebar (40px) : meme traitement
s = s.split(
  '<div className="w-10 h-10 rounded-full bg-[#2C2C2E] border border-white/[0.12] flex items-center justify-center shrink-0">'
).join(
  '<div className="w-10 h-10 rounded-full bg-[#48484A] ring-2 ring-[#007AFF]/50 ring-offset-2 ring-offset-[#1C1C1E] flex items-center justify-center shrink-0">'
);

fs.writeFileSync(p, s);
console.log('avatars mis a jour :', s !== before ? 'oui' : 'non');
// confirmation des occurrences
console.log('ring-[#007AFF]/50 presentes :', (s.match(/ring-\[#007AFF\]\/50/g) || []).length);
