import React, { useEffect } from 'react';
import { useI18n } from '../i18n/index';
import {
  Check, Lock, X, Truck, Zap, Building2, Shield, Clock, Sparkles,
  FileText, MapPin, CreditCard, ArrowRight, TrendingUp,
} from 'lucide-react';

/**
 * PlanDetailModal — Popup style Apple pour afficher les détails d'un plan tarifaire.
 * Usage : <PlanDetailModal open={open} onClose={close} plan={planData} />
 *
 * planData format:
 * {
 *   id: 'starter' | 'pme' | 'flotte',
 *   name: string,
 *   description: string,
 *   price: number,
 *   perMonth: boolean,
 *   savings?: number,          // % économisés si annuel
 *   basePrice?: number,       // prix de base
 *   perTruck?: number,        // prix par camion
 *   truckCount?: number,
 *   features: string[],
 *   lockedFeatures?: string[],
 *   gainTitle?: string,
 *   gainTime?: string,
 *   gainPeriod?: string,
 *   gainDescription?: string,
 *   gainDetail?: { label: string, value: string }[],
 *   popular?: boolean,
 *   icon?: React.ElementType,
 * }
 */
const PlanDetailModal = ({ open, onClose, onSimulate, plan }) => {
  const { t } = useI18n();

  // Escape key to close
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open || !plan) return null;

  const Icon = plan.icon || (plan.id === 'pme' ? Zap : plan.id === 'flotte' ? Building2 : Truck);

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-apple-fade"
        onClick={onClose}
        data-testid={`plan-modal-backdrop-${plan.id}`}
      />

      {/* Modal */}
      <div className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-[#1C1C1E] border border-white/[0.12] rounded-[20px] shadow-2xl shadow-black/60 animate-apple-scale">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.15] flex items-center justify-center transition-all duration-200"
          data-testid={`plan-modal-close-${plan.id}`}
          aria-label={t('planModal.close', 'Fermer')}
        >
          <X className="w-4 h-4 text-zinc-400" />
        </button>

        {/* Content */}
        <div className="p-8">
          {/* Header: Icon + Title + Description */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${
              plan.popular ? 'bg-[#007AFF]/15' : 'bg-white/[0.06]'
            }`}>
              <Icon className={`w-8 h-8 ${plan.popular ? 'text-[#007AFF]' : 'text-white'}`} />
            </div>
            <h2 className="text-2xl font-extrabold text-white tracking-tight mb-1">{plan.name}</h2>
            <p className="text-sm text-zinc-400 mb-4">{plan.description}</p>

            {/* Price */}
            <div className="flex items-baseline gap-1">
              <span className="text-5xl font-extrabold text-white font-mono tracking-tight">{plan.price}</span>
              <span className="text-xl text-zinc-400">€</span>
              <span className="text-sm text-zinc-500 ml-2">{plan.perMonth ? '/ mois' : '/ an'}</span>
            </div>

            {plan.savings && (
              <p className="text-xs text-emerald-400 font-semibold mt-2">
                {t('planModal.saveYearly', 'Économisez')} {plan.savings}% {t('planModal.vsMonthly', 'vs mensuel')}
              </p>
            )}

            {plan.basePrice && plan.perTruck && (
              <p className="text-xs text-zinc-500 mt-1">
                {t('planModal.baseLabel', 'Base')} {plan.basePrice} € {t('planModal.plusLabel', '+')} {plan.truckCount || 'X'} × {plan.perTruck} € {t('planModal.perTruck', '/ camion')}
              </p>
            )}
          </div>

          {/* Gain de temps réel */}
          {plan.gainTime && (
            <div className="bg-[#007AFF]/10 border border-[#007AFF]/20 rounded-[14px] p-5 mb-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#007AFF]" />
                  <span className="text-xs font-bold text-[#007AFF] uppercase tracking-wider">
                    {plan.gainTitle || t('planModal.gainTitle', 'Gain de temps réel')}
                  </span>
                </div>
                {plan.gainPeriod && (
                  <span className="text-[10px] font-bold bg-[#007AFF] text-white px-2.5 py-0.5 rounded-full">
                    {plan.gainPeriod}
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black font-mono text-[#007AFF]">{plan.gainTime}</span>
                <span className="text-sm text-zinc-400">/ {plan.gainPeriod || 'mois'}</span>
              </div>
              {plan.gainDescription && (
                <p className="text-xs text-zinc-400 mt-2">{plan.gainDescription}</p>
              )}

              {/* Détail du calcul */}
              {plan.gainDetail && (
                <div className="mt-4 space-y-2">
                  <p className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
                    {t('planModal.calcTitle', 'Détail du calcul')}
                  </p>
                  {plan.gainDetail.map((d, i) => (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300">{d.label}</span>
                      <span className="font-mono font-bold text-emerald-400">{d.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Features */}
          {plan.features && plan.features.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-3">
                {t('planModal.included', 'Inclus dans ce plan')}
              </h3>
              <ul className="space-y-2.5">
                {plan.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-zinc-200">
                    <div className="w-5 h-5 rounded-full bg-emerald-500/15 flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-emerald-400" />
                    </div>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Locked features */}
          {plan.lockedFeatures && plan.lockedFeatures.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-3">
                {t('planModal.notIncluded', 'Non inclus')}
              </h3>
              <ul className="space-y-2">
                {plan.lockedFeatures.map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-zinc-500">
                    <div className="w-5 h-5 rounded-full bg-zinc-700/30 flex items-center justify-center flex-shrink-0">
                      <Lock className="w-3 h-3 text-zinc-500" />
                    </div>
                    <span className="line-through decoration-zinc-600">{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Footer CTA */}
          <div className="pt-4 border-t border-white/[0.08]">
            <button
              onClick={onClose}
              className="w-full h-12 rounded-[12px] bg-[#007AFF] hover:bg-[#0055D4] active:scale-[0.98] text-white font-bold text-sm transition-all duration-200 shadow-lg shadow-[#007AFF]/25 flex items-center justify-center gap-2"
              data-testid={`plan-modal-cta-${plan.id}`}
            >
              {t('planModal.viewPlan', 'Voir ce plan')}
              <ArrowRight className="w-4 h-4" />
            </button>
            {onSimulate && (
              <button
                onClick={() => { onClose(); onSimulate(); }}
                className="w-full h-11 mt-2.5 rounded-[12px] bg-white/[0.06] border border-white/[0.1] hover:bg-white/[0.1] active:scale-[0.98] text-white font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2"
                data-testid={`plan-modal-simulate-${plan.id}`}
              >
                <TrendingUp className="w-4 h-4 text-[#007AFF]" />
                {t('planModal.simulate', 'Simuler mes économies')}
              </button>
            )}
            <p className="text-center text-[11px] text-zinc-500 mt-3">
              {t('planModal.footerNote', '30 jours d\'essai gratuit · Sans engagement · Résiliation libre')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlanDetailModal;
