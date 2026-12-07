// Integration Reveal dans LandingPage.jsx : enveloppe les sections dans <Reveal>.
// Visuel uniquement, aucune logique touchee.
const fs = require('fs');
const p = __dirname + '/../frontend/src/pages/LandingPage.jsx';
let s = fs.readFileSync(p, 'utf8');
let n = 0;

// Hero : apparition au chargement (texte + mockup)
s = s.replace(
  '<div className="lg:col-span-7">',
  '<Reveal delay={100}><div className="lg:col-span-7">'
);
// Fermeture hero texte : le div lg:col-span-7 se ferme juste avant le mockup
s = s.replace(
  '</div>\n\n          {/* Interface Mockup Dashboard (Style Pro Blanc/Gris) */}',
  '</div></Reveal>\n\n          {/* Interface Mockup Dashboard (Style Pro Blanc/Gris) */}'
);
s = s.replace(
  '<div className="lg:col-span-5">\n          <TiltCard max={7}>',
  '<div className="lg:col-span-5">\n          <Reveal delay={250}>\n          <TiltCard max={7}>'
);
s = s.replace(
  '</TiltCard>\n          </div>\n\n        </div>\n      </section>\n\n      {/* 4. CHIFFRES CLÉS */}',
  '</TiltCard>\n          </Reveal>\n          </div>\n\n        </div>\n      </section>\n\n      {/* 4. CHIFFRES CLÉS */}'
);
n += 4;

// Sections 4 a 10 : <Reveal> avant chaque <section>, </Reveal> apres </section>
const sections = [
  { open: '<section className="py-12 px-6 bg-[#111113] border-b border-white/[0.06]">', beforeClose: '{/* 5. TABLEAU COMPARATIF' },
  { open: '<section id="comparatif"', beforeClose: '{/* 6. LES 4 MODULES' },
  { open: '<section id="modules"', beforeClose: '{/* 7. CALCULATEUR DE ROI' },
  { open: '<section id="roi"', beforeClose: '{/* 8. GRILLE TARIFAIRE' },
  { open: '<section id="tarifs"', beforeClose: '{/* 9. FAQ DIRECTE' },
  { open: '<section id="faq"', beforeClose: '{/* 10. BANDEAU' },
  { open: '<section className="py-20 px-6 bg-[#000000] text-white text-center">', beforeClose: '{/* 11. PLAN DETAIL MODALS' },
];

for (const sec of sections) {
  const idx = s.indexOf(sec.open);
  if (idx === -1) { console.log('OPEN non trouve :', sec.open.slice(0, 40)); continue; }
  s = s.slice(0, idx) + '<Reveal>' + s.slice(idx);
  n++;
  // Fermer juste avant le commentaire de la section suivante (qui suit </section>)
  const closeComment = s.indexOf(sec.beforeClose, idx + 10);
  if (closeComment === -1) { console.log('CLOSE non trouve :', sec.beforeClose); continue; }
  // Chercher "</section>" avant ce commentaire
  const sectionEnd = s.lastIndexOf('</section>', closeComment);
  if (sectionEnd === -1 || sectionEnd < idx) { console.log('fin </section> non trouve avant', sec.beforeClose); continue; }
  s = s.slice(0, sectionEnd + '</section>'.length) + '</Reveal>' + s.slice(sectionEnd + '</section>'.length);
  n++;
}

fs.writeFileSync(p, s);
console.log('Reveal inserees (balises) :', n);
