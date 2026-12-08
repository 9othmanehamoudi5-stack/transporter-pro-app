// Champs mot de passe : fond invisible (identique a la carte) -> fond #2C2C2E visible
const fs = require('fs');
const p = __dirname + '/../frontend/src/pages/SettingsPage.jsx';
let s = fs.readFileSync(p, 'utf8');
const before = s;

// Les 4 inputs (3 avec h-12 + 1 suppression de compte) : fond #1C1C1E -> #2C2C2E, bordure plus visible
// On cible uniquement les lignes qui contiennent type= password + ces classes, via data-testid
const testids = [
  'settings-current-password',
  'settings-new-password',
  'settings-confirm-password',
  'delete-account-password',
];
let total = 0;
for (const tid of testids) {
  // remplace dans le bloc : trouve data-testid et remonte le bg juste avant
  s = s.split(`className="h-12 bg-[#1C1C1E] border-white/[0.08] pr-12" data-testid="${tid}"`)
      .join(`className="h-12 bg-[#2C2C2E] border-white/[0.14] rounded-xl text-white placeholder:text-zinc-500 pr-12" data-testid="${tid}"`);
  s = s.split(`className="h-12 bg-[#1C1C1E] border-white/[0.08]" data-testid="${tid}"`)
      .join(`className="h-12 bg-[#2C2C2E] border-white/[0.14] rounded-xl text-white placeholder:text-zinc-500" data-testid="${tid}"`);
  s = s.split(`className="bg-[#1C1C1E] border-white/[0.08]" data-testid="${tid}"`)
      .join(`className="bg-[#2C2C2E] border-white/[0.14] rounded-xl text-white placeholder:text-zinc-500" data-testid="${tid}"`);
  total++;
}
fs.writeFileSync(p, s);
console.log('inputs corriges :', total, '| modifie :', s !== before);
