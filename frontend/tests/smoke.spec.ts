// Transporter-Pro — tests de fumée (T9) — Chromium uniquement.
// Couvre les 6 scénarios de la phase de test, appli servie en mode "serveur
// injoignable" (les /api/* renvoient 503 via tests/server.js → mode démo).
import { test, expect, Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

// Hôtes de mesure qui ne doivent JAMAIS être contactés (post-consentement refuser
// ou pré-acceptation). Le script PostHog n'est chargé que via __tpInitPostHog().
const MEASUREMENT_HOSTS = ['posthog', 'googletagmanager', 'google-analytics', 'analytics.google', 'gtag/js'];

function isMeasurementRequest(url: string): boolean {
  const u = url.toLowerCase();
  return MEASUREMENT_HOSTS.some((h) => u.includes(h));
}

function collectMeasurementRequests(page: Page) {
  const hits: string[] = [];
  page.on('request', (r) => {
    if (isMeasurementRequest(r.url())) hits.push(r.url());
  });
  return () => hits;
}

// Détecte les clés i18n non résolues affichées en texte (ex : "sidebar.overview").
function looksLikeRawKey(text: string): boolean {
  const t = text.trim();
  // Clé typique : plusieurs segments séparés par des points, minuscules, sans espace.
  return /^[a-z][a-z0-9]*\.[a-z0-9.]+$/.test(t);
}

test.describe('Transporter-Pro — préparation test (Chromium)', () => {
  test('1. /nexum et /hero ne servent plus l\'ancienne page', async ({ page }) => {
    for (const p of ['/nexum', '/hero']) {
      await page.goto(p, { waitUntil: 'domcontentloaded' });
      // La route inconnue "*" redirige vers l'accueil.
      await page.waitForURL('http://127.0.0.1:4321/', { timeout: 20000 });
      // Plus aucune mention "Nexum" dans le document.
      await expect(page.locator('text=Nexum')).toHaveCount(0, { timeout: 10000 });
    }
    // On doit atterrir sur la page d'accueil (marque présente).
    await expect(page.getByText('Transporter-Pro', { exact: false }).first()).toBeVisible({ timeout: 20000 });
  });

  test('2. Navigateur en-US : la page / reste en français, aucune clé brute', async ({ context, page }) => {
    // On simule un navigateur en-US (le défaut fr doit l'emporter).
    await page.addInitScript(() => {
      try { Object.defineProperty(navigator, 'language', { value: 'en-US' }); } catch {}
      try { Object.defineProperty(navigator, 'languages', { value: ['en-US'] }); } catch {}
      // Ignorer une éventuelle préférence locale ancienne (tp-locale / tp-locale-v2).
      localStorage.removeItem('tp-locale');
      localStorage.removeItem('tp-locale-v2');
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    // <html lang> doit être fr (langue par défaut, détection navigateur supprimée).
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr', { timeout: 15000 });

    // Le corps contient du texte français.
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).toContain('Transporter-Pro');

    // Aucune clé i18n brute affichée.
    const allTexts = await page.$$eval('body *', (els) =>
      els
        .map((e) => (e.childElementCount === 0 ? (e.textContent || '') : ''))
        .filter(Boolean)
    );
    const rawKeys = allTexts.filter(looksLikeRawKey);
    expect(rawKeys).toEqual([]);
  });

  test('3. Aucune requête de mesure avant acceptation et après refus', async ({ page, context }) => {
    const getHits = collectMeasurementRequests(page);
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    // Le bandeau s'affiche (après ~1,2 s) si aucun consentement n'est mémorisé.
    const banner = page.locator('[data-testid="cookie-banner"]');
    await expect(banner).toBeVisible({ timeout: 20000 });

    // Avant acceptation : aucune requête vers posthog / GTM / Google Analytics.
    expect(getHits(), 'Aucune requête de mesure avant le clic Accepter').toEqual([]);

    // On refuse : toujours aucune requête de mesure.
    await page.locator('[data-testid="cookie-refuse-btn"]').click();
    await expect(banner).not.toBeVisible({ timeout: 5000 });
    // Petite attente pour laisser éventuellement partir une requête (il n\'en doit pas).
    await page.waitForTimeout(1500);
    expect(getHits(), 'Aucune requête de mesure après le clic Refuser').toEqual([]);
  });

  test('4. La vue 3D affiche la date du jour (et plus "29 oct.")', async ({ page }) => {
    await page.goto('/dashboard?view=interactive', { waitUntil: 'domcontentloaded' });
    const dateEl = page.locator('[data-testid="3d-today-date"]');
    await expect(dateEl).toBeVisible({ timeout: 30000 });

    const actual = (await dateEl.innerText()).trim();
    const expected = await page.evaluate(() => {
      const now = new Date();
      const joined =
        now.toLocaleDateString('fr-FR', { weekday: 'long' }) +
        ' ' +
        now.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
      return joined.charAt(0).toUpperCase() + joined.slice(1);
    });
    expect(actual).toBe(expected);
    expect(actual).not.toContain('29 oct');
  });

  test('5. Serveur injoignable : / = accueil, /dashboard = démo avec bandeau', async ({ page }) => {
    // Accueil : l'utilisateur démo (serveur injoignable) reste sur la page d'accueil.
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText('Transporter-Pro', { exact: false }).first()).toBeVisible({ timeout: 15000 });

    // Dashboard : s'ouvre en mode démo avec le bandeau de transparence.
    await page.goto('/dashboard', { waitUntil: 'domcontentloaded' });
    const banner = page.locator('[data-testid="demo-banner"]');
    await expect(banner).toBeVisible({ timeout: 30000 });
    await expect(banner).toContainText('Mode démonstration');
    // Le bandeau ne doit pas gêner : le contenu du dashboard est présent.
    await expect(page.locator('[data-testid="sidebar-logo"]')).toBeVisible({ timeout: 15000 });
  });

  test('6. Le texte "Format Factur-X conforme" a disparu du bundle', async ({ page }) => {
    // Charge l'accueil pour que le bundle principal soit téléchargé.
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);

    // On inspecte le(s) fichier(s) JS du build qui porte(nt) le libellé retiré (T3).
    const buildDir = path.join(__dirname, '..', 'build', 'static', 'js');
    const files = fs.existsSync(buildDir) ? fs.readdirSync(buildDir) : [];
    const jsFiles = files.filter((f) => f.endsWith('.js'));
    const joined = jsFiles.map((f) => fs.readFileSync(path.join(buildDir, f), 'utf8')).join('\n');
    expect(joined).not.toContain('Format Factur-X conforme');
  });
});
