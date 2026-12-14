import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Shield, Truck, Leaf, ArrowRight, Eye, MapPin, Camera, FileText, Check, 
  ChevronRight, Zap, Clock, AlertTriangle, ChevronDown, Award, TrendingUp,
  CreditCard, Sparkles, Building2, Users, FileCheck, Smartphone, CheckCircle2, X,
  HelpCircle, ChevronUp, Lock
} from 'lucide-react';
import Footer from '../components/Footer';
import PlanDetailModal from '../components/PlanDetailModal';
import Reveal from '../components/Reveal';
import TiltCard from '../components/TiltCard';

const LandingPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeFaq, setActiveFaq] = useState(null);
  const [timeSavingsPeriod, setTimeSavingsPeriod] = useState('month'); // 'week' | 'month' | 'year'
  const [expandedPlanDetails, setExpandedPlanDetails] = useState({ starter: false, pme: false, flotte: false });
  // États pour la tarification dynamique (Étape 5 — Nouveau modèle Base + Prix/camion)
  const [truckCount, setTruckCount] = useState(5);
  const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' | 'yearly'
  const [add3D, setAdd3D] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null); // 'starter' | 'pme' | 'flotte'

  // Calcul dynamique du prix selon le modèle Base fixe + Prix par camion + option 3D
  const calcPrice = (base, perTruck, trucks, yearly, addon3D) => {
    const t = Math.max(1, trucks);
    const monthly = base + (t * perTruck);
    const price = yearly ? Math.round(monthly * 10 / 12) : monthly;
    return price + (addon3D ? 49 : 0);
  };

  // Plan recommandé selon le nombre de camions
  const recommendedPlan = truckCount <= 3 ? 'starter' : truckCount <= 15 ? 'pme' : 'flotte';

  React.useEffect(() => {
    // Ne redirige vers le tableau de bord que si l'utilisateur est réellement connecté.
    // Les utilisateurs de démo créés automatiquement (serveur injoignable) restent sur la page d'accueil ;
    // leurs boutons (démo / connexion) mènent au tableau de bord, et /dashboard reste accessible en démo.
    if (user && !user.is_demo) navigate('/dashboard', { replace: true });
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-[#0D0D0F] text-white font-sans antialiased selection:bg-[#007AFF]/30">
      
      {/* 1. BANDEAU DE CONFORMITÉ & OFFRE */}
      <div className="bg-[#000000] text-white text-xs py-2.5 px-4 text-center fixed top-0 w-full z-[1000] border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
          <span className="bg-[#007AFF]/20 text-[#007AFF] font-semibold px-2 py-0.5 rounded text-[11px] border border-[#007AFF]/30">
            Loi 2026-2027
          </span>
          <span>Préparez votre entreprise à la transition e-CMR & Facturation : <strong className="text-white">30 jours d'essai gratuit sans engagement</strong></span>
          <a href="/3d" className="inline-flex items-center gap-1 bg-[#007AFF] hover:bg-[#0055D4] text-white font-bold px-2.5 py-0.5 rounded text-[11px] ml-2 shadow-sm transition-all">
            ✨ Maquette 3D Diorama ↗
          </a>
        </div>
      </div>

      {/* 2. NAVIGATION ÉPURÉE (Style Stripe / Pennylane) */}
      <nav className="fixed top-[37px] w-full z-[999] bg-black/70 backdrop-blur-2xl border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-6 h-18 py-3.5 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-10 h-10 bg-[#007AFF] rounded-xl flex items-center justify-center shadow-md shadow-[#007AFF]/20">
              <Truck className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white font-mono">
                Transporter<span className="text-[#007AFF]">-Pro</span>
              </span>
              <p className="text-[10px] text-zinc-500 font-medium leading-none">Logiciel Transport & Facturation</p>
            </div>
          </div>

          {/* Liens centraux */}
          <div className="hidden lg:flex items-center gap-8 text-sm font-semibold text-zinc-500">
            <a href="#comparatif" className="hover:text-[#007AFF] transition-colors">Pourquoi nous ?</a>
            <a href="#modules" className="hover:text-[#007AFF] transition-colors">Fonctionnalités</a>
            <a href="#roi" className="hover:text-[#007AFF] transition-colors">Calculateur d'économies</a>
            <a href="#tarifs" className="hover:text-[#007AFF] transition-colors">Tarifs</a>
            <a href="#faq" className="hover:text-[#007AFF] transition-colors">Questions fréquentes</a>
          </div>

          {/* Boutons d'action */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate('/login')} 
              className="text-sm font-semibold text-zinc-400 hover:text-white px-4 py-2 transition-colors" 
              data-testid="nav-login-btn"
            >
              Connexion
            </button>
            <button 
              onClick={() => navigate('/register')} 
              className="text-sm font-semibold bg-[#007AFF] hover:bg-[#0055D4] text-white px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-[#007AFF]/25 flex items-center gap-2" 
              data-testid="nav-cta-btn"
            >
              Essai gratuit
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* 3. HERO SECTION CLAIRE & PROFESSIONNELLE */}
      <section className="pt-[140px] pb-20 px-6 bg-gradient-to-b from-[#0D0D0F] to-[#111113] border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
          
          {/* Texte Hero */}
          <Reveal delay={100} className="lg:col-span-7"><div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#007AFF]/10 border border-[#007AFF]/25 text-xs font-semibold text-[#007AFF] mb-6">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              La solution de gestion conçue pour les transporteurs routiers en France
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold text-white leading-[1.12] tracking-tight mb-6" data-testid="hero-h1">
              Gérez vos transports, éditez vos e-CMR et{' '}
              <span className="text-[#007AFF]">
                sécurisez vos paiements.
              </span>
            </h1>

            <p className="text-lg text-zinc-500 max-w-2xl mb-8 leading-relaxed">
              Fini les classeurs Excel, les litiges sans preuve et les factures payées à 60 jours. <strong>Transporter-Pro</strong> réunit votre facturation, vos lettres de voiture numériques et le suivi de vos chauffeurs dans un logiciel simple et intuitif.
            </p>

            {/* Boutons d'action */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-8">
              <button 
                onClick={() => navigate('/register')} 
                className="flex items-center justify-center gap-2.5 bg-[#059669] hover:bg-[#047857] text-white font-bold px-8 py-4 rounded-xl text-base transition-all shadow-md shadow-emerald-700/15 hover:-translate-y-0.5" 
                data-testid="hero-cta-btn"
              >
                Démarrer mon essai gratuit 30 jours
                <ArrowRight className="w-5 h-5" />
              </button>
              
              <button 
                onClick={() => document.getElementById('roi')?.scrollIntoView({ behavior: 'smooth' })} 
                className="flex items-center justify-center gap-2 text-sm font-semibold text-zinc-300 hover:text-white bg-[#1C1C1E] border border-white/[0.12] hover:bg-[#2C2C2E] px-6 py-4 rounded-xl transition-all shadow-sm" 
                data-testid="hero-demo-btn"
              >
                <TrendingUp className="w-4 h-4 text-[#007AFF]" />
                Simuler mes économies
              </button>
            </div>

            {/* Badges de confiance */}
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-zinc-500">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#059669]" /> Aucune carte bancaire requise</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#059669]" /> Prêt en 2 minutes</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#059669]" /> Données hébergées en France (RGPD)</span>
            </div>
          </div></Reveal>

          {/* Interface Mockup Dashboard (Style Pro Blanc/Gris) */}
          <div className="lg:col-span-5">
          <Reveal delay={250}>
          <TiltCard max={7}>
            <div className="rounded-2xl border border-white/[0.08] bg-[#1C1C1E] p-5 shadow-2xl shadow-black/60">
              
              {/* Header fenêtre */}
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-zinc-600" />
                  <div className="w-3 h-3 rounded-full bg-zinc-600" />
                  <div className="w-3 h-3 rounded-full bg-zinc-600" />
                  <span className="text-xs text-zinc-500 font-medium ml-2">app.transporter-pro.com</span>
                </div>
                <span className="text-[11px] bg-emerald-50 text-emerald-400 px-2.5 py-0.5 rounded-full font-bold border border-emerald-200">
                  ● En direct
                </span>
              </div>

              {/* 3 Cartes de Trésorerie */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="bg-[#2C2C2E] border border-white/[0.06] rounded-xl p-3">
                  <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">À Encaisser</p>
                  <p className="text-base font-bold text-[#007AFF] font-mono mt-0.5">14 250 €</p>
                  <p className="text-[10px] text-zinc-500 mt-0.5">6 factures</p>
                </div>
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3">
                  <p className="text-[10px] text-emerald-400 uppercase font-bold tracking-wider">Encaissé</p>
                  <p className="text-base font-bold text-[#059669] font-mono mt-0.5">32 800 €</p>
                  <p className="text-[10px] text-emerald-400 font-semibold mt-0.5">↑ +18% ce mois</p>
                </div>
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                  <p className="text-[10px] text-red-400 uppercase font-bold tracking-wider">En Retard</p>
                  <p className="text-base font-bold text-red-400 font-mono mt-0.5">2 100 €</p>
                  <p className="text-[10px] text-red-400 font-semibold mt-0.5">1 relance auto</p>
                </div>
              </div>

              {/* Ordres en direct */}
              <div className="border border-white/[0.08] rounded-xl p-3 bg-[#1C1C1E] mb-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-zinc-200">Ordres de transport du jour</span>
                  <span className="text-[10px] text-zinc-500 font-medium">Temps réel</span>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs py-2 border-b border-white/[0.06]">
                    <div>
                      <p className="font-bold text-white">Paris → Lyon (Semi 24t)</p>
                      <p className="text-[11px] text-zinc-500">Chauffeur : Karim M. • Camion #04</p>
                    </div>
                    <span className="text-[10px] font-bold bg-[#007AFF]/15 text-[#007AFF] px-2.5 py-1 rounded-full border border-[#007AFF]/25">
                      GPS En route
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs py-2">
                    <div>
                      <p className="font-bold text-white">Lille → Reims</p>
                      <p className="text-[11px] text-zinc-500">Factur-X envoyée • 1 450 €</p>
                    </div>
                    <span className="text-[10px] font-bold bg-emerald-50 text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-200">
                      e-CMR Signée ✓
                    </span>
                  </div>
                </div>
              </div>

              {/* Bloc Sécurité IA */}
              <div className="bg-[#000000] text-white rounded-xl p-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#007AFF] flex items-center justify-center flex-shrink-0">
                  <Shield className="w-4 h-4 text-white" />
                </div>
                <div className="text-xs">
                  <p className="font-bold">Bouclier IA Anti-Litige</p>
                  <p className="text-zinc-400 text-[11px]">Photo au chargement horodatée : litiges infondés bloqués.</p>
                </div>
              </div>

            </div>
          </TiltCard>
          </Reveal>
          </div>

        </div>
      </section>

      {/* 4. CHIFFRES CLÉS */}
      <Reveal><section className="py-12 px-6 bg-[#111113] border-b border-white/[0.06]">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <p className="text-3xl sm:text-4xl font-black font-mono text-[#059669]">30 jours</p>
            <p className="text-xs uppercase tracking-wider text-zinc-500 mt-1 font-bold">Essai sans engagement</p>
          </div>
          <div>
            <p className="text-3xl sm:text-4xl font-black font-mono text-white">&lt; 30 sec</p>
            <p className="text-xs uppercase tracking-wider text-zinc-500 mt-1 font-bold">Pour créer une facture</p>
          </div>
          <div>
            <p className="text-3xl sm:text-4xl font-black font-mono text-[#007AFF]">Jusqu’à -80%</p>
            <p className="text-xs uppercase tracking-wider text-zinc-500 mt-1 font-bold">De litiges contestés</p>
          </div>
          <div>
            <p className="text-3xl sm:text-4xl font-black font-mono text-white">e-CMR</p>
            <p className="text-xs uppercase tracking-wider text-zinc-500 mt-1 font-bold">Signées &amp; horodatées</p>
          </div>
        </div>
      </section></Reveal>

      {/* 5. TABLEAU COMPARATIF VS ANCIENS LOGICIELS */}
      <Reveal><section id="comparatif" className="py-20 px-6 bg-[#0D0D0F]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-xs uppercase tracking-[0.2em] text-[#007AFF] font-bold">Comparatif</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2 mb-3">
              Pourquoi choisir Transporter-Pro ?
            </h2>
            <p className="text-zinc-500 text-sm max-w-xl mx-auto">
              Comparez notre solution tout-en-un aux anciens logiciels de transport traditionnels.
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#1C1C1E] overflow-hidden shadow-xl shadow-black/40">
            <div className="grid grid-cols-12 bg-[#2C2C2E] p-4 text-xs font-bold text-zinc-400 border-b border-white/[0.06] uppercase tracking-wider">
              <div className="col-span-5 sm:col-span-4">Fonctionnalité</div>
              <div className="col-span-3 sm:col-span-4 text-center text-zinc-500">Anciens logiciels (Akanea, etc.)</div>
              <div className="col-span-4 sm:col-span-4 text-center text-[#007AFF] font-extrabold">Transporter-Pro</div>
            </div>

            <div className="divide-y divide-white/[0.06] text-sm">
              <div className="grid grid-cols-12 p-4 items-center">
                <div className="col-span-5 sm:col-span-4 font-bold text-zinc-200">Transparence des prix</div>
                <div className="col-span-3 sm:col-span-4 text-center text-zinc-500 text-xs">Opaque (devis, engagement 3 ans)</div>
                <div className="col-span-4 sm:col-span-4 text-center text-emerald-400 font-bold text-xs bg-emerald-500/10 py-1.5 rounded-lg border border-emerald-500/20">Clair dès 79€/mois (Sans engagement)</div>
              </div>

              <div className="grid grid-cols-12 p-4 items-center">
                <div className="col-span-5 sm:col-span-4 font-bold text-zinc-200">Prise en main</div>
                <div className="col-span-3 sm:col-span-4 text-center text-zinc-500 text-xs">Formations lourdes et payantes</div>
                <div className="col-span-4 sm:col-span-4 text-center text-emerald-400 font-bold text-xs bg-emerald-500/10 py-1.5 rounded-lg border border-emerald-500/20">Immédiate en 2 minutes</div>
              </div>

              <div className="grid grid-cols-12 p-4 items-center">
                <div className="col-span-5 sm:col-span-4 font-bold text-zinc-200">Preuve photo Anti-Litige</div>
                <div className="col-span-3 sm:col-span-4 text-center text-red-400 text-xs font-semibold flex items-center justify-center gap-1"><X className="w-3.5 h-3.5" /> Aucune</div>
                <div className="col-span-4 sm:col-span-4 text-center text-emerald-400 font-bold text-xs bg-emerald-500/10 py-1.5 rounded-lg border border-emerald-500/20 flex items-center justify-center gap-1"><Check className="w-3.5 h-3.5 text-emerald-600" /> Analyse IA Gemini intégrée</div>
              </div>

              <div className="grid grid-cols-12 p-4 items-center">
                <div className="col-span-5 sm:col-span-4 font-bold text-zinc-200">Facturation & TVA Intra</div>
                <div className="col-span-3 sm:col-span-4 text-center text-zinc-500 text-xs">Modules complexes et payants</div>
                <div className="col-span-4 sm:col-span-4 text-center text-emerald-400 font-bold text-xs bg-emerald-500/10 py-1.5 rounded-lg border border-emerald-500/20">Factur-X automatique incluse</div>
              </div>

              <div className="grid grid-cols-12 p-4 items-center">
                <div className="col-span-5 sm:col-span-4 font-bold text-zinc-200">Suivi GPS Chauffeurs</div>
                <div className="col-span-3 sm:col-span-4 text-center text-zinc-500 text-xs">Boîtiers GPS coûteux à installer</div>
                <div className="col-span-4 sm:col-span-4 text-center text-emerald-400 font-bold text-xs bg-emerald-500/10 py-1.5 rounded-lg border border-emerald-500/20">Directement via smartphone</div>
              </div>
            </div>
          </div>
        </div>
      </section></Reveal>

      {/* 6. LES 4 MODULES CLÉS (Style Cartes Blanches) */}
      <Reveal><section id="modules" className="py-20 px-6 bg-[#111113] border-t border-white/[0.06]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-xs uppercase tracking-[0.2em] text-[#007AFF] font-bold">Tout-en-un</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2 mb-3">
              4 outils puissants dans une seule interface
            </h2>
            <p className="text-zinc-500 text-sm max-w-xl mx-auto">
              Centralisez vos opérations et débarrassez-vous de la paperasse inutile.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            
            {/* Module 1 */}
            <div className="bg-[#1C1C1E] border border-white/[0.08] rounded-2xl p-8 hover:border-[#007AFF]/40 transition-all shadow-lg shadow-black/30 hover:shadow-black/50">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-[#007AFF] flex items-center justify-center mb-6">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Facturation Électronique & Relances Automatiques</h3>
              <p className="text-sm text-zinc-500 leading-relaxed mb-6">
                Éditez vos factures en moins de 30 secondes avec calcul automatique de la TVA intracommunautaire. Relancez les clients en retard automatiquement.
              </p>
              <ul className="space-y-2 text-xs font-semibold text-zinc-400">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Remplissage automatique SIRET via l'INSEE</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Suivi des impayés et des encaissements en temps réel</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Export comptable en 1 clic</li>
              </ul>
            </div>

            {/* Module 2 */}
            <div className="bg-[#1C1C1E] border border-white/[0.08] rounded-2xl p-8 hover:border-emerald-500/40 transition-all shadow-lg shadow-black/30 hover:shadow-black/50">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mb-6">
                <FileCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">e-CMR & Lettres de Voiture Numériques</h3>
              <p className="text-sm text-zinc-500 leading-relaxed mb-6">
                Vos chauffeurs font signer le destinataire directement sur leur smartphone. Le document PDF certifié est archivé et accessible instantanément.
              </p>
              <ul className="space-y-2 text-xs font-semibold text-zinc-400">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Signature tactile sur écran smartphone</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Génération immédiate de la lettre de voiture PDF</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Conforme à la réglementation transport (e-CMR &amp; Factur-X)</li>
              </ul>
            </div>

            {/* Module 3 */}
            <div className="bg-[#1C1C1E] border border-white/[0.08] rounded-2xl p-8 hover:border-[#007AFF]/40 transition-all shadow-lg shadow-black/30 hover:shadow-black/50">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center mb-6">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Bouclier IA Anti-Litige Photos</h3>
              <p className="text-sm text-zinc-500 leading-relaxed mb-6">
                Une photo prise par le chauffeur au départ certifie l'état de la marchandise. En cas de contestation à la livraison, vous avez la preuve juridique que le colis est parti intact.
              </p>
              <ul className="space-y-2 text-xs font-semibold text-zinc-400">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Analyse des colis par vision artificielle en 3 secondes</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Preuve horodatée et géolocalisée irréfutable</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Fin des pénalités injustifiées imposées par les clients</li>
              </ul>
            </div>

            {/* Module 4 */}
            <div className="bg-[#1C1C1E] border border-white/[0.08] rounded-2xl p-8 hover:border-amber-500/40 transition-all shadow-lg shadow-black/30 hover:shadow-black/50">
              <div className="w-12 h-12 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center mb-6">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Suivi GPS & Portail Client sans Inscription</h3>
              <p className="text-sm text-zinc-500 leading-relaxed mb-6">
                Envoyez un lien public à vos clients pour qu'ils suivent l'arrivée de leur chauffeur en direct. Vos lignes téléphoniques restent libres.
              </p>
              <ul className="space-y-2 text-xs font-semibold text-zinc-400">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Lien de tracking sécurisé sans mot de passe</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Éco-score chauffeur pour économiser le carburant</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Optimisation des tournées de livraison</li>
              </ul>
            </div>

          </div>
        </div>
      </section></Reveal>

      {/* 7. CALCULATEUR DE ROI */}
      <Reveal><section id="roi" className="py-20 px-6 bg-[#0D0D0F] border-t border-white/[0.06]">
        <ROICalculator onNavigate={navigate} />
      </section></Reveal>

      {/* 8. GRILLE TARIFAIRE TRANSPARENTE */}
      <Reveal><section id="tarifs" className="py-20 px-6 bg-[#111113] border-t border-white/[0.06]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-xs uppercase tracking-[0.2em] text-[#059669] font-bold">Sans engagement</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2 mb-3">
              Des forfaits simples et adaptés à votre flotte
            </h2>
            <p className="text-zinc-500 text-sm max-w-lg mx-auto mb-8">
              Chaque plan comprend 30 jours d'essai gratuit. Résiliation libre en 1 clic.
            </p>

            {/* Sélecteur de période pour le gain de temps réel */}
            <div className="inline-flex items-center p-1.5 bg-[#2C2C2E] rounded-2xl border border-white/[0.08] text-xs font-semibold shadow-inner">
              <span className="px-3 py-1 text-zinc-500 font-bold flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#007AFF]" />
                Afficher le gain de temps :
              </span>
              <button
                onClick={() => setTimeSavingsPeriod('week')}
                className={`px-3.5 py-1.5 rounded-xl transition-all ${
                  timeSavingsPeriod === 'week'
                    ? 'bg-[#007AFF] text-white shadow-sm font-bold'
                    : 'text-zinc-500 hover:text-white'
                }`}
              >
                Par semaine
              </button>
              <button
                onClick={() => setTimeSavingsPeriod('month')}
                className={`px-3.5 py-1.5 rounded-xl transition-all ${
                  timeSavingsPeriod === 'month'
                    ? 'bg-[#007AFF] text-white shadow-sm font-bold'
                    : 'text-zinc-500 hover:text-white'
                }`}
              >
                Par mois
              </button>
              <button
                onClick={() => setTimeSavingsPeriod('year')}
                className={`px-3.5 py-1.5 rounded-xl transition-all ${
                  timeSavingsPeriod === 'year'
                    ? 'bg-[#007AFF] text-white shadow-sm font-bold'
                    : 'text-zinc-500 hover:text-white'
                }`}
              >
                Par an
              </button>
            </div>
          </div>

                    {/* === CONTRÔLES DYNAMIQUES TARIFICATION (Slider camions + Toggle billing + Add-on 3D) === */}
          <div className="flex flex-col items-center gap-5 mb-10 bg-[#1C1C1E] border border-white/[0.08] rounded-2xl p-6 max-w-2xl mx-auto">
            {/* Toggle Mensuel / Annuel */}
            <div className="flex items-center gap-2 bg-[#2C2C2E] rounded-full border border-white/[0.08] p-1 shadow-sm">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${billingCycle === 'monthly' ? 'bg-[#000000] text-white shadow' : 'text-zinc-500 hover:text-zinc-200'}`}
              >
                Mensuel
              </button>
              <button
                onClick={() => setBillingCycle('yearly')}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${billingCycle === 'yearly' ? 'bg-[#000000] text-white shadow' : 'text-zinc-500 hover:text-zinc-200'}`}
              >
                Annuel <span className="ml-1 text-xs text-emerald-500 font-bold">2 mois offerts</span>
              </button>
            </div>

            {/* Slider nombre de camions */}
            <div className="w-full">
              <label className="block text-sm font-semibold text-zinc-400 mb-3 text-center">
                Votre flotte : <span className="font-black text-white text-base">{truckCount} camion{truckCount > 1 ? 's' : ''}</span>
                {recommendedPlan === 'starter' && <span className="ml-2 text-xs bg-[#2C2C2E] text-zinc-500 px-2 py-0.5 rounded-full">Plan Starter recommandé</span>}
                {recommendedPlan === 'pme' && <span className="ml-2 text-xs bg-blue-100 text-[#007AFF] px-2 py-0.5 rounded-full">Plan PME Croissance recommandé</span>}
                {recommendedPlan === 'flotte' && <span className="ml-2 text-xs bg-emerald-100 text-emerald-400 px-2 py-0.5 rounded-full">Plan Flotte Pro recommandé</span>}
              </label>
              <input
                type="range" min={1} max={50} value={truckCount}
                onChange={e => setTruckCount(Number(e.target.value))}
                className="w-full h-2 accent-[#007AFF] cursor-pointer"
              />
              <div className="flex justify-between text-xs text-zinc-600 mt-1.5">
                <span>1 camion</span><span>25</span><span>50+</span>
              </div>
            </div>

            {/* Option Vue 3D : masquée pour Flotte Pro car incluse */}
            {recommendedPlan !== 'flotte' && (
              <label className="flex items-center gap-2.5 cursor-pointer select-none text-sm text-zinc-400 bg-[#1C1C1E] border border-orange-500/30 rounded-xl px-4 py-2.5 shadow-sm hover:border-orange-500/50 transition-all">
                <input
                  type="checkbox" checked={add3D}
                  onChange={e => setAdd3D(e.target.checked)}
                  className="w-4 h-4 accent-orange-500"
                />
                Ajouter la <strong className="mx-1">Vue 3D Interactive</strong>
                <span className="text-orange-600 font-bold">+49 €/mois</span>
              </label>
            )}
            {recommendedPlan === 'flotte' && (
              <div className="flex items-center gap-2 text-sm text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-2.5">
                <Check className="w-4 h-4 text-emerald-600" />
                Vue 3D LIVE incluse d'office en Flotte Pro
              </div>
            )}
          </div>
          {/* === FIN CONTRÔLES === */}

          <div className="grid md:grid-cols-3 gap-8 items-stretch">
            
            {/* Starter */}
            <div className="bg-[#1C1C1E] border border-white/[0.08] rounded-2xl p-7 flex flex-col justify-between hover:shadow-xl hover:shadow-black/50 transition-all">
              <div>
                <div className="inline-block px-3 py-1 rounded-full bg-[#2C2C2E] text-zinc-400 text-xs font-bold mb-4">
                  STARTER
                </div>
                <h3 className="text-xl font-bold text-white">Artisans & 1 à 3 Camions</h3>
                <p className="text-xs text-zinc-500 mt-1">L'essentiel pour démarrer sereinement.</p>
                <div className="my-5">
                  <span className="text-4xl font-extrabold font-mono text-white">
                    {calcPrice(45, 22, Math.min(truckCount, 3), billingCycle === 'yearly', false)} €
                  </span>
                  <span className="text-zinc-500 text-xs font-medium"> / mois</span>
                  {billingCycle === 'yearly'
                    ? <p className="text-[11px] text-[#059669] font-bold mt-1">Facturé annuellement — 2 mois offerts</p>
                    : <p className="text-[11px] text-zinc-600 font-medium mt-1">Base 45 € + {Math.min(truckCount, 3)} × 22 € / camion</p>
                  }
                  {recommendedPlan === 'starter' && <span className="inline-block mt-1.5 text-[10px] bg-[#000000] text-white px-2 py-0.5 rounded-full font-bold">Recommandé pour vous</span>}
                </div>

                {/* Bloc Gain de Temps Réel (Starter) */}
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 mb-6">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] uppercase font-extrabold text-[#059669] tracking-wider flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      Gain de temps réel
                    </span>
                    <span className="text-[10px] font-bold bg-[#2C2C2E] text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-200">
                      ~39 j / an
                    </span>
                  </div>
                  
                  <div className="flex items-baseline gap-1 my-1">
                    <span className="text-2xl font-black font-mono text-emerald-900">
                      {timeSavingsPeriod === 'week' ? '+6 heures' : timeSavingsPeriod === 'month' ? '+26 heures' : '+312 heures'}
                    </span>
                    <span className="text-xs text-emerald-400 font-semibold">
                      {timeSavingsPeriod === 'week' ? '/ semaine' : timeSavingsPeriod === 'month' ? '/ mois' : '/ an'}
                    </span>
                  </div>
                  
                  <p className="text-[11px] text-emerald-400 font-medium">
                    Soit près d'une journée complète de paperasse évitée chaque semaine.
                  </p>

                  {/* Bouton détail calcul */}
                  <button
                    type="button"
                    onClick={() => setExpandedPlanDetails(prev => ({ ...prev, starter: !prev.starter }))}
                    className="mt-2.5 text-[11px] font-bold text-[#059669] hover:text-emerald-900 flex items-center gap-1 underline underline-offset-2"
                  >
                    {expandedPlanDetails.starter ? 'Masquer le calcul' : 'Voir le détail du calcul'}
                    {expandedPlanDetails.starter ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  </button>

                  {expandedPlanDetails.starter && (
                    <div className="mt-3 pt-2.5 border-t border-emerald-200/80 text-[11px] text-emerald-900 space-y-1.5 font-medium animate-fadeIn">
                      <div className="flex justify-between">
                        <span>• Facturation Factur-X en 30s :</span>
                        <strong className="font-mono text-emerald-400">-2h30 / sem</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>• e-CMR & signature tactile :</span>
                        <strong className="font-mono text-emerald-400">-2h15 / sem</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>• Suivi des statuts sans appels :</span>
                        <strong className="font-mono text-emerald-400">-1h15 / sem</strong>
                      </div>
                    </div>
                  )}
                </div>

                <ul className="space-y-3 text-xs font-semibold text-zinc-400 mb-8">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Jusqu'à 3 chauffeurs</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Facturation Factur-X illimitée</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> e-CMR avec signature tactile</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Suivi des statuts des missions</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Support client français 7j/7</li>
                </ul>
              </div>
              <button 
                onClick={() => navigate('/register')} 
                className="w-full py-3.5 rounded-xl border border-white/[0.12] hover:bg-[#2C2C2E] text-zinc-200 font-bold text-sm transition-all"
              >
                Démarrer l'essai gratuit
              </button>
              <button
                onClick={() => setSelectedPlan('starter')}
                className="w-full py-2.5 mt-2.5 rounded-xl text-xs font-semibold text-[#007AFF] hover:bg-[#007AFF]/10 transition-all"
                data-testid="plan-details-starter"
              >
                Voir tous les détails
              </button>
            </div>

            {/* PME (Recommandé) */}
            <div className="bg-[#1C1C1E] border-2 border-[#007AFF] rounded-2xl p-7 flex flex-col justify-between relative shadow-xl shadow-[#007AFF]/20 scale-105">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#007AFF] text-white text-[11px] uppercase tracking-wider font-extrabold px-4 py-1 rounded-full shadow-md">
                Le choix recommandé
              </div>
              <div>
                <div className="inline-block px-3 py-1 rounded-full bg-[#007AFF]/10 text-[#007AFF] text-xs font-bold mb-4">
                  PME CROISSANCE
                </div>
                <h3 className="text-xl font-bold text-white">Flottes de 4 à 15 Camions</h3>
                <p className="text-xs text-zinc-500 mt-1">La suite complète avec l'IA Anti-Litige.</p>
                <div className="my-5">
                  <span className="text-4xl font-extrabold font-mono text-white">
                    {calcPrice(119, 17, Math.min(Math.max(truckCount, 4), 15), billingCycle === 'yearly', add3D)} €
                  </span>
                  <span className="text-zinc-500 text-xs font-medium"> / mois</span>
                  {billingCycle === 'yearly'
                    ? <p className="text-[11px] text-[#059669] font-bold mt-1">Facturé annuellement — 2 mois offerts</p>
                    : <p className="text-[11px] text-zinc-600 font-medium mt-1">Base 119 € + {Math.min(Math.max(truckCount, 4), 15)} × 17 € / camion{add3D ? ' + Vue 3D 49 €' : ''}</p>
                  }
                  {recommendedPlan === 'pme' && <span className="inline-block mt-1.5 text-[10px] bg-[#007AFF] text-white px-2 py-0.5 rounded-full font-bold">Recommandé pour vous</span>}
                </div>

                {/* Bloc Gain de Temps Réel (PME) */}
                <div className="bg-[#007AFF]/10/80 border border-[#007AFF]/20 rounded-xl p-4 mb-6 shadow-sm">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] uppercase font-extrabold text-[#007AFF] tracking-wider flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      Gain de temps réel
                    </span>
                    <span className="text-[10px] font-bold bg-[#007AFF] text-white px-2 py-0.5 rounded-full shadow-xs">
                      ~1 temps plein
                    </span>
                  </div>
                  
                  <div className="flex items-baseline gap-1 my-1">
                    <span className="text-2xl font-black font-mono text-[#007AFF]">
                      {timeSavingsPeriod === 'week' ? '+28 heures' : timeSavingsPeriod === 'month' ? '+121 heures' : '+1 450 heures'}
                    </span>
                    <span className="text-xs text-blue-400 font-semibold">
                      {timeSavingsPeriod === 'week' ? '/ semaine' : timeSavingsPeriod === 'month' ? '/ mois' : '/ an'}
                    </span>
                  </div>
                  
                  <p className="text-[11px] text-blue-400 font-medium">
                    Équivaut à <strong>1 poste administratif à temps plein</strong> économisé dans l'entreprise.
                  </p>

                  {/* Bouton détail calcul */}
                  <button
                    type="button"
                    onClick={() => setExpandedPlanDetails(prev => ({ ...prev, pme: !prev.pme }))}
                    className="mt-2.5 text-[11px] font-bold text-[#007AFF] hover:text-[#007AFF] flex items-center gap-1 underline underline-offset-2"
                  >
                    {expandedPlanDetails.pme ? 'Masquer le calcul' : 'Voir le détail du calcul'}
                    {expandedPlanDetails.pme ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  </button>

                  {expandedPlanDetails.pme && (
                    <div className="mt-3 pt-2.5 border-t border-[#007AFF]/20 text-[11px] text-[#007AFF] space-y-1.5 font-medium animate-fadeIn">
                      <div className="flex justify-between">
                        <span>• e-CMR & Factur-X multi-camions :</span>
                        <strong className="font-mono text-blue-400">-15h00 / sem</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>• Bouclier IA Anti-Litige Photos :</span>
                        <strong className="font-mono text-blue-400">-4h30 / sem</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>• Tournées optimisées OSRM (1 clic) :</span>
                        <strong className="font-mono text-blue-400">-4h30 / sem</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>• Portail de tracking client autonome :</span>
                        <strong className="font-mono text-blue-400">-4h00 / sem</strong>
                      </div>
                    </div>
                  )}
                </div>

                <ul className="space-y-3 text-xs font-semibold text-zinc-200 mb-8">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> <strong>Jusqu'à 15 chauffeurs</strong></li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> <strong>Bouclier IA Gemini Anti-Litige</strong></li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> <strong>GPS Live & Optimisation tournées</strong></li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Éco-Score carburant (-15%)</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Portail de suivi client autonome</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Support prioritaire par téléphone</li>
                </ul>
              </div>
              <button 
                onClick={() => navigate('/register')} 
                className="w-full py-4 rounded-xl bg-[#007AFF] hover:bg-[#0055D4] text-white font-bold text-sm transition-all shadow-md shadow-[#007AFF]/25"
              >
                Démarrer l'essai 30 jours
              </button>
              <button
                onClick={() => setSelectedPlan('pme')}
                className="w-full py-2.5 mt-2.5 rounded-xl text-xs font-semibold text-[#007AFF] hover:bg-[#007AFF]/10 transition-all"
                data-testid="plan-details-pme"
              >
                Voir tous les détails
              </button>
            </div>

            {/* Flotte Pro */}
            <div className="bg-[#1C1C1E] border border-white/[0.08] rounded-2xl p-7 flex flex-col justify-between hover:shadow-xl hover:shadow-black/50 transition-all">
              <div>
                <div className="inline-block px-3 py-1 rounded-full bg-[#2C2C2E] text-zinc-400 text-xs font-bold mb-4">
                  FLOTTE PRO
                </div>
                <h3 className="text-xl font-bold text-white">Grandes Flottes (+15 camions)</h3>
                <p className="text-xs text-zinc-500 mt-1">Toutes les fonctionnalités sans aucune limite.</p>
                <div className="my-5">
                  <span className="text-4xl font-extrabold font-mono text-white">
                    {calcPrice(329, 15, Math.max(truckCount, 16), billingCycle === 'yearly', false)} €
                  </span>
                  <span className="text-zinc-500 text-xs font-medium"> / mois</span>
                  {billingCycle === 'yearly'
                    ? <p className="text-[11px] text-[#059669] font-bold mt-1">Facturé annuellement — 2 mois offerts</p>
                    : <p className="text-[11px] text-zinc-600 font-medium mt-1">Base 329 € + {Math.max(truckCount, 16)} × 15 € / camion</p>
                  }
                  {recommendedPlan === 'flotte' && <span className="inline-block mt-1.5 text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded-full font-bold">Recommandé pour vous</span>}
                </div>

                {/* Bloc Gain de Temps Réel (Flotte Pro) */}
                <div className="bg-[#000000] text-white rounded-xl p-4 mb-6 shadow-md">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] uppercase font-extrabold text-[#007AFF] tracking-wider flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      Gain de temps réel
                    </span>
                    <span className="text-[10px] font-bold bg-emerald-500 text-white px-2 py-0.5 rounded-full">
                      ~2 postes temps plein
                    </span>
                  </div>
                  
                  <div className="flex items-baseline gap-1 my-1">
                    <span className="text-2xl font-black font-mono text-white">
                      {timeSavingsPeriod === 'week' ? '+70 heures' : timeSavingsPeriod === 'month' ? '+303 heures' : '+3 640 heures'}
                    </span>
                    <span className="text-xs text-zinc-400 font-semibold">
                      {timeSavingsPeriod === 'week' ? '/ semaine' : timeSavingsPeriod === 'month' ? '/ mois' : '/ an'}
                    </span>
                  </div>
                  
                  <p className="text-[11px] text-zinc-400 font-medium">
                    Équivaut à <strong>2 régulateurs / dispatcheurs</strong> administratifs à temps plein.
                  </p>

                  {/* Bouton détail calcul */}
                  <button
                    type="button"
                    onClick={() => setExpandedPlanDetails(prev => ({ ...prev, flotte: !prev.flotte }))}
                    className="mt-2.5 text-[11px] font-bold text-[#007AFF] hover:text-[#007AFF] flex items-center gap-1 underline underline-offset-2"
                  >
                    {expandedPlanDetails.flotte ? 'Masquer le calcul' : 'Voir le détail du calcul'}
                    {expandedPlanDetails.flotte ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  </button>

                  {expandedPlanDetails.flotte && (
                    <div className="mt-3 pt-2.5 border-t border-white/[0.08] text-[11px] text-zinc-400 space-y-1.5 font-medium animate-fadeIn">
                      <div className="flex justify-between">
                        <span>• e-CMR & Facturation de masse :</span>
                        <strong className="font-mono text-emerald-400">-35h00 / sem</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>• Dispatch & tournées multi-véhicules :</span>
                        <strong className="font-mono text-emerald-400">-14h00 / sem</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>• Résolution IA instantanée des litiges :</span>
                        <strong className="font-mono text-emerald-400">-11h00 / sem</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>• Flux API direct & portail autonome :</span>
                        <strong className="font-mono text-emerald-400">-10h00 / sem</strong>
                      </div>
                    </div>
                  )}
                </div>

                <ul className="space-y-3 text-xs font-semibold text-zinc-400 mb-8">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> <strong>Chauffeurs & camions illimités</strong></li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Toutes les fonctionnalités PME incluses</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Accès API dédié</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Accompagnement & onboarding sur mesure</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#059669]" /> Chargé de compte dédié</li>
                  <li className="flex items-center gap-2 text-emerald-400 font-bold">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>Vue 3D Interactive LIVE <span className="text-xs bg-emerald-100 text-emerald-400 px-2 py-0.5 rounded-full ml-1 font-bold">OFFERTE</span></span>
                  </li>
                </ul>
              </div>
              <button 
                onClick={() => navigate('/register')} 
                className="w-full py-3.5 rounded-xl border border-white/[0.12] hover:bg-[#2C2C2E] text-zinc-200 font-bold text-sm transition-all"
              >
                Démarrer l'essai gratuit
              </button>
              <button
                onClick={() => setSelectedPlan('flotte')}
                className="w-full py-2.5 mt-2.5 rounded-xl text-xs font-semibold text-[#007AFF] hover:bg-[#007AFF]/10 transition-all"
                data-testid="plan-details-flotte"
              >
                Voir tous les détails
              </button>
            </div>

          </div>
        </div>
      </section></Reveal>

      {/* 9. FAQ DIRECTE */}
      <Reveal><section id="faq" className="py-20 px-6 bg-[#0D0D0F] border-t border-white/[0.06]">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-xs uppercase tracking-[0.2em] text-[#007AFF] font-bold">Réponses claires</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2 mb-3">
              Questions Fréquentes
            </h2>
            <p className="text-zinc-500 text-sm">
              Tout ce que vous devez savoir avant de commencer.
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                q: "Quel est le prix de Transporter-Pro pour une entreprise de transport ?",
                a: "Nos tarifs s'adaptent à votre flotte : le modèle fonctionne sur une base fixe + un prix par camion. Pour un artisan (1 camion) : à partir de 67 €/mois (plan Starter). Pour une PME de 10 camions : 289 €/mois (plan PME Croissance). Pour une grande flotte de 25 camions : 704 €/mois (plan Flotte Pro, Vue 3D offerte). Tous les plans incluent 30 jours d'essai gratuit sans CB."
              },
              {
                q: "Comment fonctionne la protection IA sur les photos de colis ?",
                a: "Le chauffeur prend une photo du colis au chargement. L'IA analyse instantanément l'état de la marchandise et génère un horodatage avec géolocalisation. En cas de réclamation du destinataire à l'arrivée, vous disposez immédiatement de la preuve que le colis a été pris en charge intact."
              },
              {
                q: "Est-ce difficile de remplacer mes anciens fichiers ou logiciels ?",
                a: "Non, Transporter-Pro a été pensé pour être utilisé en 2 minutes sans formation. La recherche automatique des entreprises via l'INSEE remplit automatiquement les coordonnées de vos clients et partenaires."
              },
              {
                q: "Le logiciel est-il conforme à la réglementation française et européenne ?",
                a: "Oui, Transporter-Pro édite des factures conformes Factur-X et génère des lettres de voiture électroniques (e-CMR) reconnues légalement avec signature numérique du destinataire."
              }
            ].map((faq, idx) => (
              <div 
                key={idx} 
                className="bg-[#1C1C1E] border border-white/[0.08] rounded-xl overflow-hidden shadow-lg shadow-black/30"
              >
                <button 
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full text-left p-5 flex items-center justify-between font-bold text-sm text-zinc-200 hover:text-[#007AFF] transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-zinc-600 transition-transform ${activeFaq === idx ? 'rotate-180 text-[#007AFF]' : ''}`} />
                </button>
                {activeFaq === idx && (
                  <div className="p-5 pt-0 text-sm text-zinc-500 leading-relaxed border-t border-white/[0.06]">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section></Reveal>

      {/* 10. BANDEAU D'APPEL À L'ACTION FINAL */}
      <Reveal><section className="py-20 px-6 bg-[#000000] text-white text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">
            Reprenez le contrôle de vos transports et de votre trésorerie.
          </h2>
          <p className="text-zinc-600 text-sm mb-8 max-w-xl mx-auto">
            Testez gratuitement pendant 30 jours. Aucune carte bancaire requise à l'inscription.
          </p>
          <button 
            onClick={() => navigate('/register')} 
            className="inline-flex items-center gap-2.5 bg-[#059669] hover:bg-[#047857] text-white font-bold px-9 py-4 rounded-xl text-base transition-all shadow-lg shadow-emerald-900/30"
          >
            Démarrer mon essai gratuit — 30 jours
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section></Reveal>

      {/* 11. PLAN DETAIL MODALS */}
      {selectedPlan === 'starter' && (
        <PlanDetailModal
          open={selectedPlan === 'starter'}
          onClose={() => setSelectedPlan(null)}
          onSimulate={() => { document.getElementById('roi')?.scrollIntoView({ behavior: 'smooth' }); }}
          plan={{
            id: 'starter',
            name: 'STARTER',
            description: 'Parfait pour démarrer',
            price: calcPrice(45, 22, Math.min(truckCount, 3), billingCycle === 'yearly', false),
            perMonth: billingCycle === 'monthly',
            basePrice: 45,
            perTruck: 22,
            truckCount: Math.min(truckCount, 3),
            savings: billingCycle === 'yearly' ? Math.round(((79*12 - 759)/(79*12))*100) : undefined,
            features: [
              "Jusqu'à 3 chauffeurs",
              'Facturation Factur-X illimitée',
              'e-CMR avec signature tactile',
              'Suivi des statuts des missions',
              'Support client français 7j/7',
            ],
            lockedFeatures: [
              'Bouclier IA Anti-Litige',
              'Carte GPS temps réel',
              'Dashboard Cash-Flow',
              'Scan Code-barre',
            ],
            gainTitle: 'Gain de temps réel',
            gainTime: timeSavingsPeriod === 'week' ? '+6 heures' : timeSavingsPeriod === 'month' ? '+26 heures' : '+312 heures',
            gainPeriod: timeSavingsPeriod === 'week' ? 'semaine' : timeSavingsPeriod === 'month' ? 'mois' : 'an',
            gainDescription: 'Soit près d\u2019une journée complète de paperasse évitée chaque semaine.',
            gainDetail: [
              { label: 'Facturation Factur-X en 30s', value: '-2h30 / sem' },
              { label: 'e-CMR & signature tactile', value: '-2h15 / sem' },
              { label: 'Suivi des statuts sans appels', value: '-1h15 / sem' },
            ],
            popular: false,
          }}
        />
      )}
      {selectedPlan === 'pme' && (
        <PlanDetailModal
          open={selectedPlan === 'pme'}
          onClose={() => setSelectedPlan(null)}
          onSimulate={() => { document.getElementById('roi')?.scrollIntoView({ behavior: 'smooth' }); }}
          plan={{
            id: 'pme',
            name: 'PME CROISSANCE',
            description: 'Pour les PME en expansion',
            price: calcPrice(119, 17, Math.min(Math.max(truckCount, 4), 15), billingCycle === 'yearly', add3D),
            perMonth: billingCycle === 'monthly',
            basePrice: 119,
            perTruck: 17,
            truckCount: Math.min(Math.max(truckCount, 4), 15),
            savings: billingCycle === 'yearly' ? Math.round(((249*12 - 2390)/(249*12))*100) : undefined,
            features: [
              'Jusqu\u2019à 15 chauffeurs',
              'Bouclier IA Gemini Anti-Litige',
              'GPS Live & Optimisation tournées',
              'Éco-Score carburant (-15%)',
              'Portail de suivi client autonome',
              'Support prioritaire par téléphone',
            ],
            lockedFeatures: [
              'Scan Code-barre',
              'Portail Client avancé',
              'API Access',
            ],
            gainTitle: 'Gain de temps réel',
            gainTime: timeSavingsPeriod === 'week' ? '+28 heures' : timeSavingsPeriod === 'month' ? '+121 heures' : '+1 450 heures',
            gainPeriod: timeSavingsPeriod === 'week' ? 'semaine' : timeSavingsPeriod === 'month' ? 'mois' : 'an',
            gainDescription: 'Équivaut à 1 poste administratif à temps plein économisé dans l\u2019entreprise.',
            gainDetail: [
              { label: 'e-CMR & Factur-X multi-camions', value: '-15h00 / sem' },
              { label: 'Bouclier IA Anti-Litige Photos', value: '-4h30 / sem' },
              { label: 'Tournées optimisées OSRM (1 clic)', value: '-4h30 / sem' },
              { label: 'Portail de tracking client autonome', value: '-4h00 / sem' },
            ],
            popular: true,
          }}
        />
      )}
      {selectedPlan === 'flotte' && (
        <PlanDetailModal
          open={selectedPlan === 'flotte'}
          onClose={() => setSelectedPlan(null)}
          onSimulate={() => { document.getElementById('roi')?.scrollIntoView({ behavior: 'smooth' }); }}
          plan={{
            id: 'flotte',
            name: 'FLOTTE PRO',
            description: 'Solution entreprise complète',
            price: calcPrice(329, 15, Math.max(truckCount, 16), billingCycle === 'yearly', false),
            perMonth: billingCycle === 'monthly',
            basePrice: 329,
            perTruck: 15,
            truckCount: Math.max(truckCount, 16),
            savings: billingCycle === 'yearly' ? Math.round(((690*12 - 6624)/(690*12))*100) : undefined,
            features: [
              'Chauffeurs & camions illimités',
              'Toutes les fonctionnalités PME incluses',
              'Accès API dédié',
              'Accompagnement & onboarding sur mesure',
              'Chargé de compte dédié',
              'Vue 3D Interactive LIVE OFFERTE',
            ],
            gainTitle: 'Gain de temps réel',
            gainTime: timeSavingsPeriod === 'week' ? '+70 heures' : timeSavingsPeriod === 'month' ? '+303 heures' : '+3 640 heures',
            gainPeriod: timeSavingsPeriod === 'week' ? 'semaine' : timeSavingsPeriod === 'month' ? 'mois' : 'an',
            gainDescription: 'Équivaut à 2 régulateurs / dispatcheurs administratifs à temps plein.',
            gainDetail: [
              { label: 'e-CMR & Facturation de masse', value: '-35h00 / sem' },
              { label: 'Dispatch & tournées multi-véhicules', value: '-14h00 / sem' },
              { label: 'Résolution IA instantanée des litiges', value: '-11h00 / sem' },
              { label: 'Flux API direct & portail autonome', value: '-10h00 / sem' },
            ],
            popular: false,
          }}
        />
      )}

      {/* 11. FOOTER */}
      <Footer />

    </div>
  );
};

/* --- CALCULATEUR DE RENTABILITÉ (Style Clair & Professionnel) --- */
const ROICalculator = ({ onNavigate }) => {
  const [trucks, setTrucks] = useState(5);
  const [litiges, setLitiges] = useState(3);
  const [costPerLitige, setCostPerLitige] = useState(450);

  const pertesLitiges = litiges * costPerLitige;
  const pertesCarburant = trucks * 60;
  const totalPertes = pertesLitiges + pertesCarburant;
  const economiesLitiges = Math.round(pertesLitiges * 0.8);
  const economiesCarburant = pertesCarburant;
  const totalEconomies = economiesLitiges + economiesCarburant;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <span className="text-xs uppercase tracking-[0.2em] text-[#059669] font-bold">Simulateur de rentabilité</span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2 mb-3">
          Combien d'argent perdez-vous chaque mois ?
        </h2>
        <p className="text-zinc-500 text-sm max-w-lg mx-auto">
          Ajustez les curseurs pour calculer les économies réalisées avec Transporter-Pro sur vos litiges et votre carburant.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6 bg-[#1C1C1E] border border-white/[0.08] rounded-2xl p-6 shadow-lg shadow-black/30">
          <SliderInput
            label="Nombre de camions dans votre flotte"
            value={trucks}
            onChange={setTrucks}
            min={1} max={30} step={1}
            unit="camions"
            testId="slider-trucks"
          />
          <SliderInput
            label="Nombre de litiges / réclamations par mois"
            value={litiges}
            onChange={setLitiges}
            min={0} max={15} step={1}
            unit="litiges"
            testId="slider-litiges"
          />
          <SliderInput
            label="Coût moyen d'un litige / colis endommagé"
            value={costPerLitige}
            onChange={setCostPerLitige}
            min={100} max={1500} step={50}
            unit="€"
            testId="slider-cost"
          />
        </div>

        <div className="space-y-4">
          <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-5">
            <p className="text-xs font-bold uppercase text-red-400 tracking-wider mb-2">Pertes estimées sans Transporter-Pro</p>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-zinc-500">Litiges impayés + carburant gaspillé</span>
              <span className="text-2xl font-extrabold font-mono text-red-400">-{totalPertes.toLocaleString('fr-FR')} € / mois</span>
            </div>
          </div>

          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-5">
            <p className="text-xs font-bold uppercase text-emerald-400 tracking-wider mb-2">Économies estimées avec Transporter-Pro</p>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-zinc-500">Pertes évitées via l'IA & l'Éco-Score</span>
              <span className="text-2xl font-extrabold font-mono text-[#059669]">+{totalEconomies.toLocaleString('fr-FR')} € / mois</span>
            </div>
          </div>

          <div className="bg-[#007AFF]/10 border border-[#007AFF]/25 rounded-2xl p-4 text-center">
            <p className="text-xs text-[#007AFF] font-semibold mb-3">
              Votre investissement logiciel est rentabilisé dès la première semaine.
            </p>
            <button 
              onClick={() => onNavigate('/register')}
              className="w-full py-3 bg-[#007AFF] hover:bg-[#0055D4] text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all shadow-sm"
            >
              Récupérer mes économies maintenant →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const SliderInput = ({ label, value, onChange, min, max, step, unit, testId }) => {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex justify-between items-baseline mb-2">
        <label className="text-xs text-zinc-400 font-bold">{label}</label>
        <span className="text-base font-bold font-mono text-white" data-testid={`${testId}-value`}>
          {value} <span className="text-xs text-zinc-500 font-normal">{unit}</span>
        </span>
      </div>
      <input
        type="range"
        min={min} max={max} step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 rounded-full appearance-none cursor-pointer bg-[#2C2C2E] accent-[#007AFF]"
        data-testid={testId}
      />
      <div className="flex justify-between mt-1 text-[10px] text-zinc-500">
        <span>{min} {unit}</span>
        <span>{max} {unit}</span>
      </div>
    </div>
  );
};

export default LandingPage;
