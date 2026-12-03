/**
 * Consentement cookies (RGPD / CNIL) + activation différée des outils de mesure.
 *
 * Principe : AUCUN outil de mesure (PostHog, Firebase Analytics) ne charge ni ne
 * fait de requête avant une acceptation explicite du visiteur.
 * - Accepter  : mémorise le choix (clé "tp-consent") puis active la mesure.
 * - Refuser   : mémorise le choix ; aucun cookie ni requête vers ces services.
 * - Le consentement est mémorisé (décision + date) et ne relance pas le bandeau
 *   au chargement, sauf réouverture manuelle via « Gérer mes cookies ».
 */

const CONSENT_KEY = 'tp-consent';

function readConsent() {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && (parsed.decision === 'accepted' || parsed.decision === 'refused')) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeConsent(decision) {
  const value = JSON.stringify({ decision, date: new Date().toISOString() });
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* stockage indisponible (navigation privée) : on continue sans persister */
  }
  return value;
}

// PostHog : le snippet dans public/index.html définit window.__tpInitPostHog
// (le stub est chargé mais ne fait AUCUNE requête tant qu'init n'est pas appelé).
// On n'appelle init qu'après acceptation.
function initPostHog() {
  if (typeof window !== 'undefined' && typeof window.__tpInitPostHog === 'function') {
    try {
      window.__tpInitPostHog();
    } catch (e) {
      console.warn('[consent] Initialisation PostHog impossible :', e);
    }
  }
}

// Firebase Analytics : initialisation différée (voir services/firebase.js initAnalytics).
// Le module firebase est importé dynamiquement pour ne le charger que si nécessaire.
function initFirebaseAnalytics() {
  return import('./firebase')
    .then((mod) => {
      if (typeof mod.initAnalytics === 'function') {
        return mod.initAnalytics();
      }
      return null;
    })
    .catch((e) => {
      console.warn('[consent] Initialisation Firebase Analytics impossible :', e);
      return null;
    });
}

export function acceptConsent() {
  writeConsent('accepted');
  initPostHog();
  initFirebaseAnalytics();
}

export function refuseConsent() {
  writeConsent('refused');
  // Aucune initialisation, aucun cookie, aucune requête de mesure.
}

// Applique un consentement déjà mémorisé au démarrage (retour utilisateur accepté).
export function applyStoredConsent() {
  const consent = readConsent();
  if (consent && consent.decision === 'accepted') {
    initPostHog();
    initFirebaseAnalytics();
  }
}

export function getConsent() {
  return readConsent();
}

// Rouvre le bandeau cookies (via le lien « Gérer mes cookies »), même si un
// choix est déjà mémorisé, afin de pouvoir changer de décision.
export function reopenConsent() {
  window.dispatchEvent(new Event('tp-open-cookie-banner'));
}

export default {
  readConsent,
  writeConsent,
  acceptConsent,
  refuseConsent,
  applyStoredConsent,
  getConsent,
  reopenConsent,
};
