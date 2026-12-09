// Point 2 : retirer le noindex (passage a index, follow pour le lancement public)
const fs = require('fs');
const p = __dirname + '/../frontend/public/index.html';
let s = fs.readFileSync(p, 'utf8');
const before = s;
s = s.replace('<!-- TEST : repasser à index, follow au lancement public -->',
              '<!-- Lancement public : indexable -->');
s = s.replace('<meta name="robots" content="noindex, nofollow" />',
              '<meta name="robots" content="index, follow" />');
fs.writeFileSync(p, s);
console.log('noindex retire :', s !== before);
console.log('reste noindex :', s.includes('noindex'));
