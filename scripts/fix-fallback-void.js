// FIX CRITIQUE : le dashboard replongait dans les chauffeurs fictifs (FALLBACK)
// des que l'API renvoyait une liste VIDE (ex: apres avoir supprime son seul chauffeur).
// Correctif : le fallback n'est utilise QUE si l'appel API a echoue (backend injoignable),
// pas quand le serveur renvoie une liste legitime mais vide.
const fs = require('fs');
const p = __dirname + '/../frontend/src/pages/AdminDashboard.jsx';
let s = fs.readFileSync(p, 'utf8');
const before = s;

// 1) Ajouter un helper "ok(i)" = l'API a repondu (fulfilled), liste vide comprise
s = s.split(
  "      const get = (i) => results[i].status === 'fulfilled' ? results[i].value.data : null;"
).join(
  "      const get = (i) => results[i].status === 'fulfilled' ? results[i].value.data : null;\n      // ok(i) = l'appel API a repondu avec succes (une liste vide est une reponse valide).\n      // On ne replonge dans les donnees demo QUE si l'appel a ECHUE (backend injoignable),\n      // pas quand le serveur renvoie une liste legitime mais vide (ex: 0 chauffeur).\n      const ok = (i) => results[i].status === 'fulfilled';"
);

// 2) Les setters : fallback uniquement si !ok(i), sinon l'API (meme liste vide)
s = s.split("setStats(get(0) || FALLBACK_STATS);").join("setStats(ok(0) && get(0) ? get(0) : FALLBACK_STATS);");
s = s.split("setCashFlow(get(1) || FALLBACK_CASHFLOW);").join("setCashFlow(ok(1) && get(1) ? get(1) : FALLBACK_CASHFLOW);");
s = s.split("setDeliveries(get(2) && get(2).length > 0 ? get(2) : FALLBACK_DELIVERIES);").join("setDeliveries(ok(2) ? (get(2) || []) : FALLBACK_DELIVERIES);");
s = s.split("setInvoices(get(3) && get(3).length > 0 ? get(3) : FALLBACK_INVOICES);").join("setInvoices(ok(3) ? (get(3) || []) : FALLBACK_INVOICES);");
s = s.split("setDrivers(get(4) && get(4).length > 0 ? get(4) : FALLBACK_DRIVERS);").join("setDrivers(ok(4) ? (get(4) || []) : FALLBACK_DRIVERS);");
s = s.split("setEcoSummary(get(6) && get(6).length > 0 ? get(6) : FALLBACK_ECO_SUMMARY);").join("setEcoSummary(ok(6) && get(6) ? get(6) : FALLBACK_ECO_SUMMARY);");
s = s.split("setNotifications(get(7) && get(7).length > 0 ? get(7) : FALLBACK_NOTIFICATIONS);").join("setNotifications(ok(7) ? (get(7) || []) : FALLBACK_NOTIFICATIONS);");
s = s.split("setUnreadCount(get(8)?.count ?? 2);").join("setUnreadCount(ok(8) ? (get(8)?.count ?? 0) : 0);");
s = s.split("if (get(9)) setEcoDailyAvg(get(9));").join("if (ok(9) && get(9)) setEcoDailyAvg(get(9));");
s = s.split("if (get(10)) setInspectionSummary(get(10));").join("if (ok(10) && get(10)) setInspectionSummary(get(10));");

fs.writeFileSync(p, s);
console.log('modifie :', s !== before);
console.log('ok(4) presente :', s.includes('setDrivers(ok(4) ? (get(4) || []) : FALLBACK_DRIVERS)'));
console.log('helpers ok() :', (s.match(/const ok = /g) || []).length);
