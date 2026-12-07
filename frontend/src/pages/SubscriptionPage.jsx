import React, { useState } from 'react';
import { useSubscription } from '../contexts/SubscriptionContext';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../i18n/index';
import { Button } from '../components/ui/button';
import { Switch } from '../components/ui/switch';
import PlanDetailModal from '../components/PlanDetailModal';
import { 
  Check, Crown, Truck, Zap, Shield, Clock, 
  ChevronRight, Sparkles, Building2, Lock
} from 'lucide-react';
import { toast } from 'sonner';

// Stripe Payment Links — in-app version (NO free trial, prevents abuse).
// Keys are `{planId}_{billing}`. Source of truth lives in the user's Stripe Dashboard.
const STRIPE_PAYMENT_LINKS = {
  starter_monthly: 'https://buy.stripe.com/test_cNibJ3b7Jejn8yQgIwenS06',
  starter_yearly:  'https://buy.stripe.com/test_00w28t2Bda3702kdwkenS07',
  pme_monthly:     'https://buy.stripe.com/test_fZu28tb7J3EJ7uM1NCenS08',
  pme_yearly:      'https://buy.stripe.com/test_6oU5kFcbNfnr16o77WenS09',
  flotte_monthly:  'https://buy.stripe.com/test_6oU7sNejVb7bcP69g4enS0a',
  flotte_yearly:   'https://buy.stripe.com/test_eVqeVfcbNa37cP6bocenS0b',
};

// Legacy → new plan id mapping. Existing users still see the correct card highlighted.
const LEGACY_PLAN_MAP = { solo: 'starter', croissance: 'pme', flotte_pro: 'flotte' };
const normalizePlanId = (p) => LEGACY_PLAN_MAP[p] || p;

const buildPlans = (t) => [
  {
    id: 'starter',
    name: t('subscription.plans.starter.name', 'STARTER'),
    description: t('subscription.plans.starter.description', 'Parfait pour démarrer'),
    monthlyPrice: 79,
    yearlyPrice: 759,
    features: [
      t('subscription.plans.starter.f1', "Jusqu'à 3 camions"),
      t('subscription.plans.starter.f2', 'Livraisons illimitées'),
      t('subscription.plans.starter.f3', 'Tracking client basique'),
      t('subscription.plans.starter.f4', 'Support email'),
    ],
    lockedFeatures: [
      t('subscription.plans.starter.lf1', 'Génération PDF e-CMR'),
      t('subscription.plans.starter.lf2', 'Carte GPS temps réel'),
      t('subscription.plans.starter.lf3', 'Dashboard Cash-Flow'),
      t('subscription.plans.starter.lf4', 'Scan Code-barre'),
    ],
    icon: Truck,
    popular: false,
  },
  {
    id: 'pme',
    name: t('subscription.plans.pme.name', 'PME'),
    description: t('subscription.plans.pme.description', 'Pour les PME en expansion'),
    monthlyPrice: 249,
    yearlyPrice: 2390,
    features: [
      t('subscription.plans.pme.f1', "Jusqu'à 15 camions"),
      t('subscription.plans.pme.f2', 'e-CMR PDF illimitées'),
      t('subscription.plans.pme.f3', 'Carte GPS temps réel'),
      t('subscription.plans.pme.f4', 'IA Anti-litige'),
      t('subscription.plans.pme.f5', 'Cash-Flow Dashboard'),
      t('subscription.plans.pme.f6', 'Score Éco-conduite'),
      t('subscription.plans.pme.f7', 'Support prioritaire'),
    ],
    lockedFeatures: [
      t('subscription.plans.pme.lf1', 'Scan Code-barre'),
      t('subscription.plans.pme.lf2', 'Portail Client avancé'),
      t('subscription.plans.pme.lf3', 'API Access'),
    ],
    icon: Zap,
    popular: true,
  },
  {
    id: 'flotte',
    name: t('subscription.plans.flotte.name', 'FLOTTE'),
    description: t('subscription.plans.flotte.description', 'Solution entreprise complète'),
    monthlyPrice: 690,
    yearlyPrice: 6624,
    features: [
      t('subscription.plans.flotte.f1', 'Camions illimités'),
      t('subscription.plans.flotte.f2', 'Toutes fonctionnalités'),
      t('subscription.plans.flotte.f3', 'Scan Code-barre'),
      t('subscription.plans.flotte.f4', 'Portail Client avancé'),
      t('subscription.plans.flotte.f5', 'API Access complet'),
      t('subscription.plans.flotte.f6', 'Carte Temps Réel'),
      t('subscription.plans.flotte.f7', 'Support 24/7'),
      t('subscription.plans.flotte.f8', 'Manager dédié'),
    ],
    lockedFeatures: [],
    icon: Building2,
    popular: false,
  },
];

export const SubscriptionPage = () => {
  const { t } = useI18n();
  const [isYearly, setIsYearly] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const { plan: currentPlan, loading } = useSubscription();
  const { user } = useAuth();
  const PLANS = buildPlans(t);
  // Normalize legacy plan ids (solo/croissance/flotte_pro) so existing users still see the right card highlighted.
  const currentPlanId = normalizePlanId(currentPlan);

  const handleSelectPlan = (planId) => {
    if (!user) {
      toast.error(t('toasts.loginRequired', 'Veuillez vous connecter pour changer de plan'));
      return;
    }

    if (currentPlanId === planId) {
      toast.info(t('toasts.alreadyOnPlan', 'Vous êtes déjà sur ce plan'));
      return;
    }

    const key = `${planId}_${isYearly ? 'yearly' : 'monthly'}`;
    const baseUrl = STRIPE_PAYMENT_LINKS[key];
    if (!baseUrl) {
      toast.error(`${t('toasts.error', 'Erreur')} : lien Stripe introuvable (${key})`);
      return;
    }
    // Build the final URL by simple concatenation — Stripe Payment Links accept
    // `prefilled_email` and `client_reference_id` as query params. We only append
    // params that have a value (empty ones can make Stripe reject the link).
    const parts = [];
    if (user.email) parts.push(`prefilled_email=${encodeURIComponent(user.email)}`);
    if (user.id) parts.push(`client_reference_id=${encodeURIComponent(user.id)}`);
    const url = parts.length > 0 ? `${baseUrl}?${parts.join('&')}` : baseUrl;
    toast.success(t('toasts.redirectingStripe', 'Redirection vers le paiement sécurisé Stripe…'));
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const savings = (monthly, yearly) => {
    const yearlySavings = (monthly * 12) - yearly;
    return Math.round((yearlySavings / (monthly * 12)) * 100);
  };

  const getPlanBadgeColor = (planId) => {
    switch(normalizePlanId(planId)) {
      case 'starter': return 'bg-zinc-600';
      case 'pme': return 'bg-[#0066FF]';
      case 'flotte': return 'bg-gradient-to-r from-yellow-500 to-orange-500';
      default: return 'bg-zinc-600';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-2">{t('subscription.title', 'Mon Abonnement')}</h2>
        <p className="text-zinc-400">{t('subscription.subtitle', 'Choisissez le plan qui correspond à votre flotte')}</p>
      </div>

      {/* Current Status */}
      {currentPlan && (
        <div className="bg-[#0066FF]/10 border border-[#0066FF]/30 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Crown className="w-6 h-6 text-[#0066FF]" />
              <div>
                <p className="font-semibold">
                  {t('subscription.currentPlan', 'Plan actuel')} : {PLANS.find(p => p.id === currentPlanId)?.name || currentPlanId}
                </p>
                <p className="text-sm text-zinc-400">
                  {t('subscription.billingCycle', 'Facturation')} {isYearly ? t('subscription.billingYearly', 'annuelle') : t('subscription.billingMonthly', 'mensuelle')}
                </p>
              </div>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm text-white ${getPlanBadgeColor(currentPlan)}`}>
              {t('subscription.active', 'Actif')}
            </span>
          </div>
        </div>
      )}

      {/* Billing Toggle */}
      <div className="flex items-center justify-center gap-4">
        <span className={`font-medium ${!isYearly ? 'text-white' : 'text-zinc-400'}`}>
          {t('subscription.monthly', 'Mensuel')}
        </span>
        <Switch
          checked={isYearly}
          onCheckedChange={setIsYearly}
          className="data-[state=checked]:bg-[#0066FF]"
          data-testid="billing-toggle"
        />
        <span className={`font-medium ${isYearly ? 'text-white' : 'text-zinc-400'}`}>
          {t('subscription.yearly', 'Annuel')}
        </span>
        <span className="px-3 py-1 bg-green-500/10 text-green-400 rounded-full text-sm font-medium">
          {t('subscription.saveYear', '-20% (2 mois offerts)')}
        </span>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PLANS.map((plan) => {
          const isCurrentPlan = currentPlanId === plan.id;
          const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
          const Icon = plan.icon;

          return (
            <div 
              key={plan.id}
              className={`relative bg-[#121214] border rounded-2xl p-6 transition-all ${
                plan.popular 
                  ? 'border-[#0066FF] ring-1 ring-[#0066FF]' 
                  : 'border-[#27272A] hover:border-zinc-600'
              }`}
              data-testid={`plan-${plan.id}`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="px-4 py-1 bg-[#0066FF] text-white text-xs font-semibold rounded-full flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    {t('subscription.popular', 'POPULAIRE')}
                  </span>
                </div>
              )}

              {/* Plan Header */}
              <div className="text-center mb-6">
                <div className={`w-14 h-14 mx-auto mb-4 rounded-xl flex items-center justify-center ${
                  plan.popular ? 'bg-[#0066FF]' : 'bg-[#1A1A1E]'
                }`}>
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
                <p className="text-sm text-zinc-400">{plan.description}</p>
              </div>

              {/* Price */}
              <div className="text-center mb-6">
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-4xl font-bold">{price}</span>
                  <span className="text-zinc-400">€</span>
                </div>
                <p className="text-sm text-zinc-400">
                  {isYearly ? t('subscription.perYear', '/an') : t('subscription.perMonth', '/mois')}
                </p>
                {isYearly && (
                  <p className="text-xs text-green-400 mt-1">
                    {t('subscription.save', 'Économisez {percent}%').replace('{percent}', savings(plan.monthlyPrice, plan.yearlyPrice))}
                  </p>
                )}
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-4">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-3 text-sm">
                    <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {/* Locked Features */}
              {plan.lockedFeatures && plan.lockedFeatures.length > 0 && (
                <ul className="space-y-2 mb-6 pt-3 border-t border-[#27272A]">
                  {plan.lockedFeatures.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-3 text-sm text-zinc-500">
                      <Lock className="w-4 h-4 flex-shrink-0" />
                      <span className="line-through">{feature}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* CTA Button */}
              <Button
                onClick={() => handleSelectPlan(plan.id)}
                disabled={loading}
                className={`w-full h-12 font-semibold ${
                  isCurrentPlan
                    ? 'bg-green-600 hover:bg-green-700'
                    : plan.popular
                      ? 'bg-[#0066FF] hover:bg-[#0052CC]'
                      : 'bg-[#1A1A1E] hover:bg-[#27272A] border border-[#27272A]'
                }`}
                data-testid={`select-plan-${plan.id}`}
              >
                {isCurrentPlan ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    {t('subscription.currentPlanBtn', 'Plan actuel')}
                  </>
                ) : (
                  <>
                    {t('subscription.selectPlan', 'Choisir ce plan')}
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
              <button
                onClick={() => setSelectedPlan(plan.id)}
                className="w-full h-9 mt-2.5 rounded-[10px] text-xs font-semibold text-[#007AFF] hover:bg-[#007AFF]/10 transition-all duration-200"
                data-testid={`plan-details-${plan.id}`}
              >
                {t('planModal.viewDetails', 'Voir tous les détails')}
              </button>
            </div>
          );
        })}
      </div>

      {/* === BANDEAU QUOTA FACTUR-X === */}
      <div className="bg-blue-950/40 border border-blue-800/40 rounded-xl p-5 flex items-start gap-4">
        <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
          <Zap className="w-5 h-5 text-blue-400" />
        </div>
        <div>
          <p className="font-semibold text-white text-sm mb-1">{t('sub.quotaTitle', "Quota Facturation Électronique Factur-X inclus")}</p>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Chaque plan inclut <strong className="text-white">{t('sub.quotaIncluded', "25 factures Factur-X par camion et par mois")}</strong>.
            Au-delà de ce quota : <strong className="text-white">{t('sub.quotaExtra', "0,35 € HT / facture supplémentaire")}</strong> {t('sub.quotaOverText', "Pour couvrir les coûts de transmission PDP/PPF et d'archivage légal 10 ans.")}
          </p>
          <p className="text-xs text-blue-400 mt-2 font-medium">
            Exemple : pour 10 camions → 250 factures/mois incluses (couvre 95% des besoins TRM standard).
          </p>
        </div>
      </div>

      {/* === SECTION ADD-ONS === */}
      <div className="bg-[#121214] border border-[#27272A] rounded-xl p-6 space-y-4">
        <h3 className="text-lg font-semibold text-white mb-2">Options & Extensions</h3>

        {/* Add-on Vue 3D */}
        {(currentPlan === 'flotte_pro' || currentPlan === 'flotte') ? (
          <div className="flex items-center gap-4 bg-emerald-950/30 border border-emerald-700/30 rounded-xl p-4">
            <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <Check className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-white text-sm">{t('sub.view3dTitle', "Vue 3D Interactive LIVE — Flotte & Missions")}</p>
              <p className="text-xs text-zinc-400 mt-0.5">{t('sub.view3dDescA', "Supervision en temps réel de votre dépôt logistique 3D. Camions animés, badges télématiques, clic → fiche mission.")}</p>
            </div>
            <span className="flex-shrink-0 text-xs bg-emerald-500 text-white px-3 py-1 rounded-full font-bold">INCLUSE</span>
          </div>
        ) : (
          <div className="flex items-center gap-4 bg-[#1A1A1E] border border-[#27272A] hover:border-orange-500/40 rounded-xl p-4 transition-all">
            <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
              <Zap className="w-5 h-5 text-orange-400" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-white text-sm">{t('sub.view3dTitle', "Vue 3D Interactive LIVE — Flotte & Missions")}</p>
              <p className="text-xs text-zinc-400 mt-0.5">{t('sub.view3dDescB', "Tour de contrôle 3D pour votre dépôt. Camions en temps réel, badges holographiques et alertes visuelles d'incident.")}</p>
            </div>
            <div className="flex-shrink-0 flex flex-col items-end gap-1.5">
              <span className="text-sm font-bold text-orange-400">+49 €/mois</span>
              <button
                className="text-xs bg-orange-500 hover:bg-orange-600 text-white px-3 py-1 rounded-full font-semibold transition-colors"
                onClick={() => window.open('https://buy.stripe.com/test_ADDON_3D_A_CREER', '_blank')}
              >
                Activer
              </button>
            </div>
          </div>
        )}

        {/* Engagement Annuel */}
        <div className="flex items-center gap-4 bg-[#1A1A1E] border border-[#27272A] rounded-xl p-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
            <Check className="w-5 h-5 text-green-400" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-white text-sm">{t('sub.annualTitle', "Engagement Annuel — 2 mois offerts")}</p>
            <p className="text-xs text-zinc-400 mt-0.5">{t('sub.annualDesc', "Passez en facturation annuelle et économisez l'équivalent de 2 mois de votre abonnement (-16,7%).")}</p>
          </div>
          <div className="flex-shrink-0">
            <span className="text-xs bg-green-500/10 text-green-400 border border-green-500/30 px-3 py-1 rounded-full font-semibold">-16,7 %</span>
          </div>
        </div>
      </div>

      {/* Features Comparison */}
      <div className="bg-[#121214] border border-[#27272A] rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">{t('subscription.whyUpgrade', 'Pourquoi passer au plan supérieur ?')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-[#1A1A1E] rounded-lg">
            <Shield className="w-8 h-8 text-[#0066FF] mb-3" />
            <h4 className="font-semibold mb-1">{t('subscription.upgrade1Title', 'IA Anti-litige')}</h4>
            <p className="text-sm text-zinc-400">{t('subscription.upgrade1Desc', "Protégez-vous des fausses réclamations avec l'analyse photo automatique")}</p>
          </div>
          <div className="p-4 bg-[#1A1A1E] rounded-lg">
            <Zap className="w-8 h-8 text-yellow-400 mb-3" />
            <h4 className="font-semibold mb-1">{t('subscription.upgrade2Title', 'Cash-Flow Instantané')}</h4>
            <p className="text-sm text-zinc-400">{t('subscription.upgrade2Desc', "Facturez à la seconde et suivez l'argent bloqué en temps réel")}</p>
          </div>
          <div className="p-4 bg-[#1A1A1E] rounded-lg">
            <Clock className="w-8 h-8 text-green-400 mb-3" />
            <h4 className="font-semibold mb-1">{t('subscription.upgrade3Title', 'Support Prioritaire')}</h4>
            <p className="text-sm text-zinc-400">{t('subscription.upgrade3Desc', 'Assistance dédiée pour résoudre vos problèmes rapidement')}</p>
          </div>
        </div>
      </div>

      {/* Plan Detail Modal */}
      {selectedPlan && (() => {
        const p = PLANS.find(x => x.id === selectedPlan);
        if (!p) return null;
        const price = isYearly ? p.yearlyPrice : p.monthlyPrice;
        return (
          <PlanDetailModal
            open={!!selectedPlan}
            onClose={() => setSelectedPlan(null)}
            plan={{
              id: p.id,
              name: p.name,
              description: p.description,
              price,
              perMonth: !isYearly,
              basePrice: p.monthlyPrice,
              savings: isYearly ? savings(p.monthlyPrice, p.yearlyPrice) : undefined,
              features: p.features,
              lockedFeatures: p.lockedFeatures,
              popular: p.popular,
              icon: p.icon,
            }}
          />
        );
      })()}
    </div>
  );
};

export default SubscriptionPage;
