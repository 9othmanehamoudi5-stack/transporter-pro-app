import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { Button } from './ui/button';
import { useI18n } from '../i18n/index';
import {
  acceptConsent,
  refuseConsent,
  getConsent,
  applyStoredConsent,
  reopenConsent,
} from '../services/consent';

/**
 * Bandeau de consentement cookies (RGPD / CNIL).
 * - « Refuser » aussi visible que « Accepter & Continuer ».
 * - Le choix est mémorisé (clé tp-consent : accepted/refused + date) via services/consent.js.
 * - Le texte décrit la réalité : mesure d'audience UNIQUEMENT après acceptation.
 * - « Gérer mes cookies » rouvre ce bandeau à tout moment (event tp-open-cookie-banner).
 */
export const CookieBanner = () => {
  const [visible, setVisible] = useState(false);
  const { t } = useI18n();

  // Au montage : si un consentement « accepted » est mémorisé, on active la mesure
  // dès le chargement ; sinon le bandeau s'affiche (sauf choix déjà mémorisé).
  useEffect(() => {
    applyStoredConsent();
    const existing = getConsent();
    if (!existing) {
      const timer = setTimeout(() => setVisible(true), 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  // Permet de rouvrir le bandeau via le lien « Gérer mes cookies ».
  useEffect(() => {
    const handler = () => setVisible(true);
    window.addEventListener('tp-open-cookie-banner', handler);
    return () => window.removeEventListener('tp-open-cookie-banner', handler);
  }, []);

  const handleAccept = useCallback(() => {
    acceptConsent();
    setVisible(false);
  }, []);

  const handleRefuse = useCallback(() => {
    refuseConsent();
    setVisible(false);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed bottom-4 left-4 right-4 md:left-4 md:right-4 md:max-w-md z-50 animate-in fade-in slide-in-from-bottom-5 duration-300"
      data-testid="cookie-banner"
    >
      <div className="bg-[#121216]/95 border border-[#27272A] rounded-2xl p-5 shadow-2xl backdrop-blur-xl text-xs text-zinc-300">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 flex-shrink-0 flex items-center justify-center text-blue-400">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="flex-1 space-y-2">
            <span className="font-bold text-white text-sm block">
              {t('cookies.title', 'Confidentialité & Données (RGPD)')}
            </span>
            <p className="leading-relaxed text-zinc-400">
              {t('cookies.text', "Seuls les cookies techniques strictement nécessaires au fonctionnement de l'application sont posés. Aucune mesure d'audience (analytics) n'est activée sans votre acceptation. Le refus ne désactive rien : l'application reste pleinement utilisable.")}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <Button
                size="sm"
                onClick={handleAccept}
                className="bg-[#0066FF] hover:bg-[#0052cc] text-white font-medium text-xs h-8 px-4"
                data-testid="cookie-accept-btn"
              >
                {t('cookies.accept', 'Accepter & Continuer')}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleRefuse}
                className="border-[#3F3F46] text-zinc-200 hover:bg-zinc-800 font-medium text-xs h-8 px-4"
                data-testid="cookie-refuse-btn"
              >
                {t('cookies.refuse', 'Refuser')}
              </Button>
              <button
                onClick={reopenConsent}
                className="text-zinc-400 hover:text-white underline text-[11px] transition-colors"
                data-testid="cookie-manage-link"
              >
                {t('cookies.manage', 'Gérer mes cookies')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookieBanner;
