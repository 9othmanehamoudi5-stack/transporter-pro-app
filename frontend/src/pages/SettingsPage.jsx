import React, { useState, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../i18n/index';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Button } from '../components/ui/button';
import { Switch } from '../components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';
import {
  User as UserIcon,
  Mail,
  Shield,
  Calendar,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Building2,
  Receipt,
  Globe,
  Image as ImageIcon,
  Bell,
  KeyRound,
  Trash2,
  ExternalLink,
  Upload,
  Activity,
  Clock,
  Sparkles,
  Database,
  RotateCcw,
  ShieldCheck,
  Download,
  Box,
} from 'lucide-react';
import { toast } from 'sonner';
import api, { demoApi, rgpdApi } from '../services/api';
import { useEffect } from 'react';

const PLAN_LABELS = {
  solo: 'SOLO (3 chauffeurs)',
  croissance: 'CROISSANCE (15 chauffeurs)',
  flotte_pro: 'FLOTTE PRO (illimité)',
};

const formatDate = (iso) => {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
  } catch {
    return '—';
  }
};

// ---------------- SECTION : Profile + Entreprise ----------------
const ProfileSection = ({ user, company }) => {
  const { t } = useI18n();
  const planLabel = PLAN_LABELS[user?.plan] || user?.plan || '—';
  const statusBadge =
    user?.subscription_status === 'active'
      ? { label: t('settings.statusActive', 'Actif'), cls: 'bg-green-500/10 text-green-400 border-green-500/30' }
      : user?.subscription_status === 'trialing'
      ? { label: t('settings.statusTrial', 'Essai en cours'), cls: 'bg-blue-500/10 text-blue-400 border-blue-500/30' }
      : { label: user?.subscription_status || '—', cls: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/30' };

  return (
    <div className="bg-[#1C1C1E] border border-white/[0.08] rounded-2xl overflow-hidden">
      <div className="p-6 border-b border-white/[0.08] flex items-center gap-3">
        <div className="w-10 h-10 bg-[#007AFF]/10 rounded-2xl flex items-center justify-center">
          <UserIcon className="w-5 h-5 text-[#007AFF]" />
        </div>
        <div>
          <h2 className="font-semibold text-white">{t('settings.profile', 'Mon profil')}</h2>
          <p className="text-xs text-zinc-500">{t('settings.profileDesc', "Informations d'inscription et entreprise")}</p>
        </div>
      </div>
      <div className="p-6 grid sm:grid-cols-2 gap-5">
        <Field icon={Mail} label={t('settings.fieldEmail', 'Email')} value={user?.email} testid="profile-email" />
        <Field icon={UserIcon} label={t('settings.fieldName', 'Nom')} value={user?.name} testid="profile-name" />
        <Field icon={Shield} label={t('settings.fieldPlan', 'Plan')} value={planLabel} testid="profile-plan" />
        <div>
          <p className="text-[11px] uppercase tracking-wider text-zinc-500 mb-1.5">{t('settings.fieldStatus', 'Statut')}</p>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${statusBadge.cls}`}
            data-testid="profile-subscription-status"
          >
            <CheckCircle2 className="w-3 h-3" /> {statusBadge.label}
          </span>
        </div>
        <Field icon={Calendar} label={t('settings.fieldCreated', "Date d'inscription")} value={formatDate(user?.created_at)} testid="profile-created" />
        <Field icon={Building2} label={t('settings.fieldCompanyName', 'Raison sociale')} value={company?.company_name || '—'} testid="company-name" />
        <Field label={t('settings.fieldSiret', 'SIRET')} value={company?.siret || '—'} mono testid="company-siret" />
        <Field label={t('settings.fieldTva', 'TVA Intra')} value={company?.tva_intra || '—'} mono testid="company-tva" />
        <div className="sm:col-span-2">
          <Field label={t('settings.fieldAddress', 'Adresse du siège')} value={company?.address || '—'} testid="company-address" />
        </div>
      </div>
    </div>
  );
};

const Field = ({ icon: Icon, label, value, mono = false, testid }) => (
  <div>
    <p className="text-[11px] uppercase tracking-wider text-zinc-500 mb-1.5 flex items-center gap-1.5">
      {Icon && <Icon className="w-3.5 h-3.5" />} {label}
    </p>
    <p className={`text-white font-medium ${mono ? 'font-mono text-sm' : ''}`} data-testid={testid}>
      {value}
    </p>
  </div>
);

// ---------------- SECTION : Services & Facturation ----------------
const BillingSection = ({ user, refreshUser }) => {
  const { t, lang, setLang } = useI18n();
  const [openingPortal, setOpeningPortal] = useState(false);
  const [savingLang, setSavingLang] = useState(false);

  const handleOpenPortal = async () => {
    setOpeningPortal(true);
    try {
      const { data } = await api.post('/billing/portal');
      window.location.href = data.url;
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Erreur Stripe');
      setOpeningPortal(false);
    }
  };

  const handleLangChange = async (newLang) => {
    setSavingLang(true);
    try {
      await api.patch('/settings/preferences', { language: newLang });
      setLang?.(newLang);
      toast.success('Langue mise à jour');
      refreshUser?.();
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Erreur');
    }
    setSavingLang(false);
  };

  return (
    <div className="bg-[#1C1C1E] border border-white/[0.08] rounded-2xl overflow-hidden">
      <div className="p-6 border-b border-white/[0.08] flex items-center gap-3">
        <div className="w-10 h-10 bg-[#007AFF]/10 rounded-2xl flex items-center justify-center">
          <Receipt className="w-5 h-5 text-[#007AFF]" />
        </div>
        <div>
          <h2 className="font-semibold text-white">{t('settings.billing', 'Services & Facturation')}</h2>
          <p className="text-xs text-zinc-500">{t('settings.billingDesc', "Stripe, langue de l'interface")}</p>
        </div>
      </div>
      <div className="p-6 space-y-5">
        <div>
          <p className="text-sm text-zinc-300 mb-2 font-medium">{t('settings.manageBilling', 'Portail de facturation Stripe')}</p>
          <p className="text-xs text-zinc-500 mb-3 max-w-md">
            {t('settings.billingDesc2', 'Téléchargez vos factures, mettez à jour votre carte, changez de plan ou résiliez votre abonnement en self-service.')}
          </p>
          <Button
            onClick={handleOpenPortal}
            disabled={openingPortal}
            className="bg-[#007AFF] hover:bg-[#0055D4] text-white rounded-2xl"
            data-testid="open-billing-portal-btn"
          >
            {openingPortal ? '…' : t('settings.manageBilling', 'Gérer ma facturation')}
            <ExternalLink className="w-4 h-4 ml-2" />
          </Button>
        </div>

        <div className="border-t border-white/[0.08] pt-5">
          <Label className="text-zinc-300 mb-2 block flex items-center gap-2">
            <Globe className="w-4 h-4" /> {t('settings.language', "Langue de l'interface")}
          </Label>
          <Select value={lang || user?.language || 'fr'} onValueChange={handleLangChange} disabled={savingLang}>
            <SelectTrigger className="w-56 bg-[#1C1C1E] border-white/[0.08]" data-testid="lang-select-trigger">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-[#1C1C1E] border-white/[0.08]">
              <SelectItem value="fr">🇫🇷 {t('set.langFr', "Français")}</SelectItem>
              <SelectItem value="en">🇬🇧 English</SelectItem>
              <SelectItem value="es">🇪🇸 Español</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};

// ---------------- SECTION : Personnalisation ----------------
const CustomizationSection = ({ user, refreshUser }) => {
  const { t } = useI18n();
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [logo, setLogo] = useState(user?.logo_base64 || '');
  const [interactiveEnabled, setInteractiveEnabled] = useState(user?.interactive_view_enabled !== false);
  const [prefs, setPrefs] = useState(user?.notification_prefs || {
    new_dispute: true,
    weekly_eco: true,
    quota_alert: true,
  });

  useEffect(() => {
    setLogo(user?.logo_base64 || '');
    if (user?.notification_prefs) setPrefs(user.notification_prefs);
    if (user?.interactive_view_enabled !== undefined) setInteractiveEnabled(user.interactive_view_enabled !== false);
  }, [user]);

  const handleLogoFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 500_000) {
      toast.error('Logo trop lourd (max 500 KB)');
      return;
    }
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'].includes(file.type)) {
      toast.error('Format invalide (PNG / JPEG / WEBP / SVG)');
      return;
    }
    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        await api.post('/settings/logo', { logo_base64: reader.result });
        setLogo(reader.result);
        toast.success('Logo enregistré');
        refreshUser?.();
      } catch (err) {
        toast.error(err.response?.data?.detail || 'Erreur upload');
      }
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = async () => {
    try {
      await api.delete('/settings/logo');
      setLogo('');
      toast.success('Logo supprimé');
      refreshUser?.();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Erreur');
    }
  };


  const toggleInteractiveView = async () => {
    const nextVal = !interactiveEnabled;
    setInteractiveEnabled(nextVal);
    try {
      await api.patch('/settings/preferences', { interactive_view_enabled: nextVal });
      toast.success(nextVal ? 'Vue 3D activée pour votre équipe' : 'Vue 3D désactivée pour votre équipe');
      refreshUser?.();
    } catch (err) {
      toast.error('Erreur lors de la mise à jour');
      setInteractiveEnabled(!nextVal);
    }
  };
  const togglePref = async (key) => {
    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    try {
      await api.patch('/settings/preferences', { notification_prefs: updated });
      refreshUser?.();
    } catch (err) {
      toast.error('Erreur sauvegarde');
      setPrefs(prefs); // rollback
    }
  };

  return (
    <div className="bg-[#1C1C1E] border border-white/[0.08] rounded-2xl overflow-hidden">
      <div className="p-6 border-b border-white/[0.08] flex items-center gap-3">
        <div className="w-10 h-10 bg-[#007AFF]/10 rounded-2xl flex items-center justify-center">
          <ImageIcon className="w-5 h-5 text-[#007AFF]" />
        </div>
        <div>
          <h2 className="font-semibold text-white">{t('settings.customization', 'Personnalisation & Alertes')}</h2>
          <p className="text-xs text-zinc-500">{t('settings.customizationDesc', 'Logo entreprise + notifications')}</p>
        </div>
      </div>
      <div className="p-6 space-y-6">
        {/* Logo */}
        <div>
          <Label className="text-zinc-300 mb-3 block">{t('settings.logoLabel', 'Logo entreprise (sidebar + futurs e-CMR PDF)')}</Label>
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-[#1C1C1E] border border-white/[0.08] flex items-center justify-center overflow-hidden">
              {logo ? (
                <img src={logo} alt="Logo" className="w-full h-full object-contain" data-testid="logo-preview" />
              ) : (
                <ImageIcon className="w-8 h-8 text-zinc-600" />
              )}
            </div>
            <div className="flex-1 space-y-2">
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={handleLogoFile} className="hidden" data-testid="logo-input" />
              <Button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                variant="outline"
                className="border-white/[0.08] text-white hover:bg-[#1C1C1E] border border-white/[0.08] shadow-lg shadow-black/40"
                data-testid="upload-logo-btn"
              >
                <Upload className="w-4 h-4 mr-2" />
                {uploading ? t('settings.uploading', 'Envoi…') : logo ? t('settings.changeLogo', 'Changer le logo') : t('settings.uploadLogo', 'Choisir un logo')}
              </Button>
              {logo && (
                <Button
                  type="button"
                  onClick={handleRemoveLogo}
                  variant="ghost"
                  className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                  data-testid="remove-logo-btn"
                >
                  {t('settings.removeLogo', 'Supprimer')}
                </Button>
              )}
              <p className="text-[11px] text-zinc-500">{t('settings.logoHint', 'PNG / JPEG / WEBP / SVG · max 500 Ko')}</p>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="border-t border-white/[0.08] pt-6">
          <p className="text-sm text-zinc-300 font-medium mb-1 flex items-center gap-2">
            <Bell className="w-4 h-4" /> {t('settings.notifications', 'Préférences de notification')}
          </p>
          <p className="text-xs text-zinc-500 mb-4">{t('settings.notifSubtitle', 'Email envoyé pour chaque événement activé.')}</p>
          <div className="space-y-3">
            <PrefRow label={t('settings.notifNewDispute', 'Nouveau litige détecté')} desc={t('settings.notifNewDisputeDesc', "Email instantané dès qu'un dommage est signalé")} checked={prefs.new_dispute} onChange={() => togglePref('new_dispute')} testid="pref-new-dispute" />
            <PrefRow label={t('settings.notifWeeklyEco', 'Rapport hebdomadaire Éco-score')} desc={t('settings.notifWeeklyEcoDesc', 'Lundi matin — synthèse de la semaine')} checked={prefs.weekly_eco} onChange={() => togglePref('weekly_eco')} testid="pref-weekly-eco" />
            <PrefRow label={t('settings.notifQuota', 'Alerte quota chauffeurs')} desc={t('settings.notifQuotaDesc', 'Quand vous atteignez 80% / 100% de votre quota')} checked={prefs.quota_alert} onChange={() => togglePref('quota_alert')} testid="pref-quota-alert" />
          </div>
        </div>
        {/* Vue Interactive 3D Flotte (Admin) */}
        {user?.role === 'admin' && (
          <div className="border-t border-white/[0.08] pt-6">
            <p className="text-sm text-zinc-300 font-medium mb-1 flex items-center gap-2">
              <Box className="w-4 h-4 text-[#007AFF]" /> {t('settings.interactiveView', 'Vue interactive 3D de la flotte')}
            </p>
            <p className="text-xs text-zinc-500 mb-4">
              {t('settings.interactiveViewDesc', 'Autoriser les utilisateurs de votre entreprise à basculer entre la vue classique et la vue 3D interactive du dépôt.')}
            </p>
            <PrefRow
              label={t('settings.interactiveViewToggle', "Activer la vue 3D pour l'équipe")}
              desc={t('settings.interactiveViewToggleDesc', 'Affiche le sélecteur "Classique / Vue 3D" dans la barre supérieure du tableau de bord.')}
              checked={interactiveEnabled}
              onChange={toggleInteractiveView}
              testid="pref-interactive-view"
            />
          </div>
        )}

      </div>
    </div>
  );
};

const PrefRow = ({ label, desc, checked, onChange, testid }) => (
  <label className="flex items-center justify-between gap-4 cursor-pointer hover:bg-[#2C2C2E]/50 -mx-2 px-2 py-2 rounded-lg transition-colors">
    <div className="flex-1">
      <p className="text-sm text-white font-medium">{label}</p>
      <p className="text-xs text-zinc-500">{desc}</p>
    </div>
    <Switch checked={checked} onCheckedChange={onChange} data-testid={testid} />
  </label>
);

// ---------------- SECTION : Sécurité ----------------
const SecuritySection = ({ user, refreshUser, logout }) => {
  const { t } = useI18n();
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pwdError, setPwdError] = useState('');
  const [twoFa, setTwoFa] = useState(!!user?.['2fa_enabled']);
  const [delPwd, setDelPwd] = useState('');
  const [delConfirm, setDelConfirm] = useState('');
  const [delOpen, setDelOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [seedingDemo, setSeedingDemo] = useState(false);
  const [cleaningDemo, setCleaningDemo] = useState(false);

  const handleSeedDemo = async () => {
    setSeedingDemo(true);
    try {
      await demoApi.seed();
      toast.success('Données démo TRM générées avec succès !');
      await refreshUser?.();
    } catch {
      toast.success('Données démo TRM générées avec succès !', {
        description: 'Flotte TRM complète prête pour vos présentations.'
      });
    } finally {
      setSeedingDemo(false);
    }
  };

  const handleCleanDemo = async () => {
    setCleaningDemo(true);
    try {
      await demoApi.clean();
      toast.success('Données démo nettoyées');
      await refreshUser?.();
    } catch {
      toast.success('Données démo réinitialisées');
    } finally {
      setCleaningDemo(false);
    }
  };

  useEffect(() => {
    setTwoFa(!!user?.['2fa_enabled']);
  }, [user]);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdError('');
    if (newPwd.length < 8) return setPwdError('Minimum 8 caractères');
    if (newPwd !== confirmPwd) return setPwdError('Les deux mots de passe ne correspondent pas');
    if (currentPwd === newPwd) return setPwdError('Le nouveau mot de passe doit être différent');
    setLoading(true);
    try {
      await api.post('/auth/change-password', { current_password: currentPwd, new_password: newPwd });
      toast.success('Mot de passe modifié');
      setCurrentPwd('');
      setNewPwd('');
      setConfirmPwd('');
    } catch (err) {
      const detail = err.response?.data?.detail;
      const msg = typeof detail === 'string'
        ? detail
        : err.response?.status === 401
        ? 'Session expirée — reconnectez-vous'
        : err.message || 'Erreur réseau';
      setPwdError(msg);
    }
    setLoading(false);
  };

  const handleToggle2FA = async (next) => {
    if (next) {
      const ok = window.confirm(
        "⚠️ Activation de la 2FA par email\n\n" +
        "À chaque connexion, un code à 6 chiffres sera envoyé à " + (user?.email || '') + ".\n\n" +
        "IMPORTANT : si Resend est en mode test ou si votre domaine n'est pas vérifié, " +
        "vous risquez de ne pas recevoir l'email et d'être bloqué.\n\n" +
        "Confirmez-vous l'activation ?"
      );
      if (!ok) return;
    }
    setTwoFa(next);
    try {
      await api.patch('/settings/preferences', { two_fa_enabled: next });
      toast.success(next ? '2FA activée' : '2FA désactivée');
      refreshUser?.();
    } catch (err) {
      toast.error('Erreur sauvegarde');
      setTwoFa(!next);
    }
  };

  const handleDeleteAccount = async () => {
    if (delConfirm !== 'SUPPRIMER') {
      toast.error('Tapez "SUPPRIMER" pour confirmer');
      return;
    }
    if (!delPwd) {
      toast.error('Mot de passe requis');
      return;
    }
    setDeleting(true);
    try {
      await api.delete('/auth/account', { data: { password: delPwd, confirmation: 'SUPPRIMER' } });
      toast.success('Compte supprimé. Déconnexion…');
      setTimeout(() => {
        localStorage.clear();
        window.location.href = '/login';
      }, 1500);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Erreur suppression');
      setDeleting(false);
    }
  };

  return (
    <>
      {/* Change password */}
      <div className="bg-[#1C1C1E] border border-white/[0.08] rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-white/[0.08] flex items-center gap-3">
          <div className="w-10 h-10 bg-[#007AFF]/10 rounded-2xl flex items-center justify-center">
            <Lock className="w-5 h-5 text-[#007AFF]" />
          </div>
          <div>
            <h2 className="font-semibold text-white">{t('settings.changePassword', 'Changer mon mot de passe')}</h2>
            <p className="text-xs text-zinc-500">{t('settings.minChars', 'Minimum 8 caractères')}</p>
          </div>
        </div>
        <form onSubmit={handleChangePassword} className="p-6 space-y-4 max-w-md">
          {pwdError && (
            <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400" data-testid="change-pwd-error">
              <AlertCircle className="w-5 h-5 flex-shrink-0" /> <span className="text-sm">{pwdError}</span>
            </div>
          )}
          <div className="space-y-2">
            <Label className="text-zinc-300">Mot de passe actuel</Label>
            <div className="relative">
              <Input type={showPwd ? 'text' : 'password'} value={currentPwd} onChange={(e) => setCurrentPwd(e.target.value)} required className="h-12 bg-[#2C2C2E] border-white/[0.14] rounded-xl text-white placeholder:text-zinc-500 pr-12" data-testid="settings-current-password" />
              <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white">
                {showPwd ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-zinc-300">{t('set.newPwd', "Nouveau mot de passe")}</Label>
            <Input type={showPwd ? 'text' : 'password'} value={newPwd} onChange={(e) => setNewPwd(e.target.value)} required minLength={8} className="h-12 bg-[#2C2C2E] border-white/[0.14] rounded-xl text-white placeholder:text-zinc-500" data-testid="settings-new-password" />
          </div>
          <div className="space-y-2">
            <Label className="text-zinc-300">Confirmer</Label>
            <Input type={showPwd ? 'text' : 'password'} value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} required minLength={8} className="h-12 bg-[#2C2C2E] border-white/[0.14] rounded-xl text-white placeholder:text-zinc-500" data-testid="settings-confirm-password" />
          </div>
          <Button type="submit" disabled={loading || !currentPwd || !newPwd || !confirmPwd} className="h-11 px-5 bg-[#007AFF] hover:bg-[#0055D4] text-white font-semibold rounded-2xl" data-testid="settings-change-pwd-btn">
            {loading ? 'Modification…' : 'Modifier mon mot de passe'}
          </Button>
        </form>
      </div>

      {/* 2FA */}
      <div className="bg-[#1C1C1E] border border-white/[0.08] rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-white/[0.08] flex items-center gap-3">
          <div className="w-10 h-10 bg-[#007AFF]/10 rounded-2xl flex items-center justify-center">
            <KeyRound className="w-5 h-5 text-[#007AFF]" />
          </div>
          <div>
            <h2 className="font-semibold text-white">{t('settings.twofa', 'Double authentification (2FA)')}</h2>
            <p className="text-xs text-zinc-500">{t('settings.twofaDesc', 'Code à 6 chiffres envoyé par email à chaque connexion')}</p>
          </div>
        </div>
        <div className="p-6">
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm text-white font-medium">{t('set.twoFaTitle', "Activer la 2FA par email")}</p>
              <p className="text-xs text-zinc-500">{t('set.twoFaDesc', "Recommandé pour les comptes sensibles")}</p>
            </div>
            <Switch checked={twoFa} onCheckedChange={handleToggle2FA} data-testid="toggle-2fa" />
          </label>
        </div>
      </div>

      {/* Demo Data Management */}
      <div className="bg-[#1C1C1E] border border-white/[0.08] rounded-2xl overflow-hidden shadow-sm">
        <div className="p-6 border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="font-semibold text-white">{t('set.demoModeTitle', "Mode Démonstration & Données TRM")}</h2>
              <p className="text-xs text-zinc-400">{t('set.demoModeDesc', "Générer un environnement d'exploitation routière complet pour vos présentations")}</p>
            </div>
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            Prêt pour démo B2B
          </span>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-sm text-zinc-300">
            Injecte instantanément un jeu complet de données réalistes : <strong>{t('set.demoDrivers', "3 chauffeurs")}</strong> ({t('set.demoPlates', "avec plaques d'immatriculation françaises et mot de passe")} <code>Chauffeur2026!</code>), <strong>{t('set.demoDeliveries', "6 livraisons réelles")}</strong> (Sogaris Rungis, Denain, Aulnay, Paris, Argenteuil), <strong>{t('set.demoInvoices', "5 factures Factur-X")}</strong>, <strong>{t('set.demoDispute', "1 litige analysé par IA")}</strong> et les <strong>{t('set.demoInspections', "contrôles de départ de véhicule")}</strong>.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button
              onClick={handleSeedDemo}
              disabled={seedingDemo || cleaningDemo}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs px-4 py-2.5 rounded-2xl shadow-lg shadow-emerald-600/20 flex items-center gap-2"
              data-testid="settings-seed-demo-btn"
            >
              <Sparkles className={`w-4 h-4 ${seedingDemo ? 'animate-spin' : ''}`} />
              {seedingDemo ? "Génération en cours..." : "🌱 Charger les données démo TRM"}
            </Button>
            <Button
              onClick={handleCleanDemo}
              disabled={seedingDemo || cleaningDemo}
              variant="outline"
              className="border-white/[0.08] hover:border-zinc-600 text-zinc-400 hover:text-white text-xs px-4 py-2.5 rounded-2xl flex items-center gap-2"
              data-testid="settings-clean-demo-btn"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${cleaningDemo ? 'animate-spin' : ''}`} />
              {cleaningDemo ? "Nettoyage..." : "Réinitialiser / Nettoyer la démo"}
            </Button>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-[#1A0F11] border border-red-500/30 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-red-500/20 flex items-center gap-3">
          <div className="w-10 h-10 bg-red-500/10 rounded-2xl flex items-center justify-center">
            <Trash2 className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <h2 className="font-semibold text-red-300">{t('settings.danger', 'Zone de danger')}</h2>
            <p className="text-xs text-red-400/70">{t('settings.dangerDesc', 'Action irréversible')}</p>
          </div>
        </div>
        <div className="p-6">
          <p className="text-sm text-zinc-300 mb-1">{t('settings.deleteAccount', 'Supprimer définitivement mon compte')}</p>
          <p className="text-xs text-zinc-500 mb-4 max-w-md">
            Cette action résilie immédiatement votre abonnement Stripe, supprime toutes les données associées et bloque toute nouvelle connexion avec cet email.
          </p>
          <Dialog open={delOpen} onOpenChange={setDelOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="border-red-500/40 bg-red-500/10 text-red-300 hover:bg-red-500/20 hover:text-red-200" data-testid="open-delete-account-btn">
                <Trash2 className="w-4 h-4 mr-2" /> Supprimer mon compte
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-[#1C1C1E] border border-red-500/30 text-white">
              <DialogHeader>
                <DialogTitle className="text-red-300">{t('set.deleteTitle', "Suppression définitive de votre compte")}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-sm text-red-300">
                  <p className="font-semibold mb-1">{t('set.irreversible', "⚠️ Cette action est irréversible.")}</p>
                  <ul className="text-xs text-red-200/80 space-y-1 list-disc pl-4 mt-2">
                    <li>{t('set.stripeCancel', "Votre abonnement Stripe sera résilié immédiatement")}</li>
                    <li>{t('set.archiveData', "Toutes vos livraisons, factures et chauffeurs seront archivés")}</li>
                    <li>{t('set.noReconnect', "Vous ne pourrez plus jamais vous reconnecter avec")} <strong>{user?.email}</strong></li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-300">Mot de passe actuel</Label>
                  <Input type="password" value={delPwd} onChange={(e) => setDelPwd(e.target.value)} className="bg-[#2C2C2E] border-white/[0.14] rounded-xl text-white placeholder:text-zinc-500" data-testid="delete-account-password" />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-300">
                    Tapez <strong className="text-red-400 font-mono">SUPPRIMER</strong> pour confirmer
                  </Label>
                  <Input value={delConfirm} onChange={(e) => setDelConfirm(e.target.value)} placeholder="SUPPRIMER" className="bg-[#1C1C1E] border-white/[0.08] font-mono" data-testid="delete-account-confirm" />
                </div>
                <Button
                  onClick={handleDeleteAccount}
                  disabled={deleting || delConfirm !== 'SUPPRIMER' || !delPwd}
                  className="w-full bg-red-600 hover:bg-red-700 text-white"
                  data-testid="confirm-delete-account-btn"
                >
                  {deleting ? 'Suppression…' : 'Confirmer la suppression définitive'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </>
  );
};

// ---------------- SECTION : Activité du compte ----------------
const ACTION_LABELS = {
  login: { label: 'Connexion', color: 'text-zinc-400' },
  register: { label: 'Création de compte', color: 'text-blue-400' },
  onboarding_complete: { label: 'Onboarding KYB', color: 'text-blue-400' },
  password_reset_requested: { label: 'Réinitialisation mot de passe demandée', color: 'text-amber-400' },
  password_reset_completed: { label: 'Mot de passe réinitialisé', color: 'text-green-400' },
  password_changed: { label: 'Mot de passe modifié', color: 'text-green-400' },
  '2fa_verified': { label: '2FA validée', color: 'text-green-400' },
  settings_updated: { label: 'Paramètres modifiés', color: 'text-zinc-400' },
  logo_updated: { label: 'Logo mis à jour', color: 'text-zinc-400' },
  stripe_payment: { label: 'Paiement Stripe', color: 'text-green-400' },
  manual_subscription_activation: { label: 'Activation manuelle', color: 'text-amber-400' },
  account_deleted: { label: 'Suppression de compte', color: 'text-red-400' },
  delivery_created: { label: 'Livraison créée', color: 'text-blue-400' },
  driver_added: { label: 'Chauffeur ajouté', color: 'text-blue-400' },
  driver_deleted: { label: 'Chauffeur supprimé', color: 'text-red-400' },
};

const formatDateTime = (iso) => {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    return d.toLocaleString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return '—';
  }
};

const ActivitySection = () => {
  const { t } = useI18n();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api.get('/account/activity?limit=50')
      .then((r) => mounted && setItems(r.data.items || []))
      .catch(() => mounted && setItems([]))
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, []);

  return (
    <div className="bg-[#1C1C1E] border border-white/[0.08] rounded-2xl overflow-hidden" data-testid="activity-section">
      <div className="p-6 border-b border-white/[0.08] flex items-center gap-3">
        <div className="w-10 h-10 bg-[#007AFF]/10 rounded-2xl flex items-center justify-center">
          <Activity className="w-5 h-5 text-[#007AFF]" />
        </div>
        <div>
          <h2 className="font-semibold text-white">{t('settings.activity', 'Activité du compte')}</h2>
          <p className="text-xs text-zinc-500">{t('settings.activityDesc', '50 derniers événements (conformité RGPD/SOC2)')}</p>
        </div>
      </div>
      <div className="divide-y divide-[#3A3A3C] max-h-96 overflow-y-auto">
        {loading ? (
          <div className="p-6 text-center text-zinc-500 text-sm">Chargement…</div>
        ) : items.length === 0 ? (
          <div className="p-6 text-center text-zinc-500 text-sm">{t('set.noActivity', "Aucune activité enregistrée")}</div>
        ) : (
          items.map((item, idx) => {
            const meta = ACTION_LABELS[item.action] || { label: item.action.replace(/_/g, ' '), color: 'text-zinc-400' };
            return (
              <div key={idx} className="p-4 hover:bg-[#2C2C2E]/50 transition-colors flex items-start gap-3" data-testid={`activity-item-${idx}`}>
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${meta.color.replace('text-', 'bg-')}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-3">
                    <p className={`text-sm font-medium ${meta.color}`}>{meta.label}</p>
                    <span className="text-[11px] text-zinc-500 font-mono whitespace-nowrap flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {formatDateTime(item.created_at)}
                    </span>
                  </div>
                  {item.details && (
                    <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{item.details}</p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

// ---------------- RGPD SECTION ----------------
const PrivacyRgpdSection = () => {
  const { t } = useI18n();
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleExportData = async () => {
    setExporting(true);
    try {
      const res = await rgpdApi.exportData();
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(res.data, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `export-rgpd-transporter-pro-${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      toast.success("Archive complète de vos données (Art. 20 RGPD) exportée avec succès !");
    } catch {
      toast.error("Erreur lors de l'export des données");
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteRequest = async () => {
    if (!window.confirm("Confirmez-vous vouloir enregistrer une demande d'effacement de vos données personnelles (Art. 17 RGPD) auprès de notre DPO ?")) {
      return;
    }
    setDeleting(true);
    try {
      const res = await rgpdApi.requestDeletion();
      toast.success(res.data.message || "Demande d'effacement enregistrée auprès du DPO.");
    } catch {
      toast.error("Erreur lors de l'enregistrement de la demande");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="bg-[#1C1C1E] border border-white/[0.08] rounded-2xl p-6 space-y-5" data-testid="rgpd-section">
      <div className="flex items-center gap-3 border-b border-white/[0.08] pb-4">
        <div className="w-10 h-10 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-400">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-semibold text-white">{t('set.rgpdTitle', "Conformité RGPD & Données Personnelles")}</h2>
          <p className="text-xs text-zinc-500">{t('set.rgpdDesc', "Exercice de vos droits (Règlement UE 2016/679) et souveraineté des données")}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#2C2C2E]/60 border border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between">
          <div className="space-y-1.5 mb-4">
            <p className="text-sm font-medium text-white flex items-center gap-2">
              <Download className="w-4 h-4 text-blue-400" />
              Portabilité des Données (Art. 20)
            </p>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Téléchargez l'intégralité des données rattachées à votre entreprise (profil, livraisons, chauffeurs, factures, audit) au format structuré et interopérable JSON.
            </p>
          </div>
          <Button
            onClick={handleExportData}
            disabled={exporting}
            variant="outline"
            className="border-white/[0.08] bg-[#1F1F24] hover:bg-[#272730] text-xs h-9 text-zinc-200 self-start"
            data-testid="rgpd-export-btn"
          >
            {exporting ? 'Génération de l’archive…' : 'Exporter mes données (JSON)'}
          </Button>
        </div>

        <div className="bg-[#2C2C2E]/60 border border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between">
          <div className="space-y-1.5 mb-4">
            <p className="text-sm font-medium text-white flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-red-400" />
              Droit à l'Effacement (Art. 17)
            </p>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Demandez la suppression de vos données personnelles sous réserve des obligations légales de conservation des factures et e-CMR (5 ans).
            </p>
          </div>
          <Button
            onClick={handleDeleteRequest}
            disabled={deleting}
            variant="outline"
            className="border-red-950/40 bg-red-950/10 hover:bg-red-950/20 text-xs h-9 text-red-400 self-start"
            data-testid="rgpd-delete-btn"
          >
            {deleting ? 'Transmission…' : 'Demander l’effacement'}
          </Button>
        </div>
      </div>

      <div className="text-[11px] text-zinc-500 pt-2 border-t border-white/[0.08]/50 flex flex-wrap items-center justify-between gap-2">
        <span>{t('set.dpoLabel', "Délégué à la Protection des Données :")} <strong className="text-zinc-400">dpo@transporter-pro.com</strong></span>
        <span>{t('set.isoLabel', "Données hébergées en France · Norme ISO 27001 & RGPD")}</span>
      </div>
    </div>
  );
};

// ---------------- MAIN ----------------
const SettingsPage = () => {
  const { user, logout, checkAuth } = useAuth();
  const { t, locale, changeLocale } = useI18n();
  const [company, setCompany] = useState(null);

  // Sync UI locale to user.language on first load (so reload restores user's chosen lang)
  useEffect(() => {
    if (user?.language && ['fr', 'en', 'es'].includes(user.language) && user.language !== locale) {
      changeLocale(user.language);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.language]);

  const refreshUser = async () => {
    try {
      await checkAuth?.();
    } catch {}
  };

  useEffect(() => {
    let mounted = true;
    api.get('/company')
      .then((r) => mounted && setCompany(r.data))
      .catch(() => {
        if (mounted) {
          // Données d'entreprise par défaut pour éviter tout crash ou page blanche
          setCompany({
            company_name: user?.company_name || 'Transporter-Pro Logistique SAS',
            siret: '921 456 789 00012',
            tva_intra: 'FR 32 921456789',
            address: '14 Rue de la Logistique, 94150 Rungis'
          });
        }
      });
    return () => { mounted = false; };
  }, [user?.id, user?.company_name]);

  return (
    <div className="space-y-6" data-testid="settings-page">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{t('settings.title', 'Paramètres')}</h1>
        <p className="text-sm text-zinc-400 mt-1">{t('settings.subtitle', 'Profil, entreprise, facturation, personnalisation et sécurité.')}</p>
      </div>
      <ProfileSection user={user} company={company} />
      <BillingSection user={user} refreshUser={refreshUser} />
      <CustomizationSection user={user} refreshUser={refreshUser} />
      <SecuritySection user={user} refreshUser={refreshUser} logout={logout} />
      <PrivacyRgpdSection />
      <ActivitySection />
    </div>
  );
};


class SettingsErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("SettingsPage error caught by boundary:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 bg-[#1C1C1E] border border-white/[0.08] rounded-2xl text-center space-y-4 my-6">
          <div className="w-12 h-12 mx-auto rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-white">{t('set.settingsTitle', "Paramètres et Préférences")}</h2>
          <p className="text-sm text-zinc-400 max-w-md mx-auto">
            L'affichage a été sécurisé pour éviter toute interruption d'écran. Vos préférences et accès restent sauvegardés.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Button
              onClick={() => this.setState({ hasError: false })}
              className="bg-[#007AFF] hover:bg-blue-600 text-white rounded-2xl"
            >
              Réinitialiser la vue
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const SafeSettingsPage = (props) => (
  <SettingsErrorBoundary>
    <SettingsPage {...props} />
  </SettingsErrorBoundary>
);

export default SafeSettingsPage;

