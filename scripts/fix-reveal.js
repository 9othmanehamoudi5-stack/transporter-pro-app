// Correction du hero : Reveal texte + Reveal mockup (geste CRLF)
const fs = require('fs');
const p = __dirname + '/../frontend/src/pages/LandingPage.jsx';
let s = fs.readFileSync(p, 'utf8');
const before = s;

// 1) Fermer le Reveal du texte hero (div lg:col-span-7 se termine avant le commentaire mockup)
const closeRe = /(\r?\n\s*)<\/div>(\r?\n\s*)(\{\/\* Interface Mockup Dashboard)/;
s = s.replace(closeRe, (m, a, b, c) => a + '</div></Reveal>' + b + c);

// 2) Ouvrir Reveal autour du TiltCard (mockup)
s = s.replace(/(<div className="lg:col-span-5">)(\r?\n\s*)<TiltCard max={7}>/,
  (m, d, nl) => d + nl + '<Reveal delay={250}>' + nl + '<TiltCard max={7}>');

// 3) Fermer Reveal du mockup apres </TiltCard>
s = s.replace(/(<\/TiltCard>)(\r?\n\s*)<\/div>/,
  (m, tc, nl) => tc + nl + '</Reveal>' + nl + '</div>');

fs.writeFileSync(p, s);
console.log('modifie:', s !== before);
