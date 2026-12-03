import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../i18n/index';
import { Info } from 'lucide-react';

/**
 * Bandeau discret de mode démonstration.
 * S'affiche uniquement lorsque la session courante est une démo :
 *  - utilisateur de démo (user.is_demo === true), ou
 *  - serveur injoignable, qui bascule automatiquement sur l'utilisateur de démo.
 * Positionné en haut du flux (non fixed) pour ne pas gêner la vue 3D.
 */
export const DemoBanner = () => {
  const { user } = useAuth();
  const { t } = useI18n();

  const isDemo = user?.is_demo === true;
  if (!isDemo) return null;

  return (
    <div
      data-testid="demo-banner"
      className="w-full text-center text-[11px] px-3 py-1.5 bg-amber-500/10 text-amber-300 border-b border-amber-500/20 flex items-center justify-center gap-1.5"
    >
      <Info className="w-3.5 h-3.5 flex-shrink-0" />
      <span>{t('demo.banner', 'Mode démonstration : données fictives')}</span>
    </div>
  );
};

export default DemoBanner;
