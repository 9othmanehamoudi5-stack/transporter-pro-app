import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Truck, AlertCircle, Eye, EyeOff, KeyRound, Sparkles } from 'lucide-react';
import { useI18n } from '../i18n/index';

export const LoginPage = () => {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // 2FA challenge state
  const [twoFaToken, setTwoFaToken] = useState('');
  const [twoFaCode, setTwoFaCode] = useState('');
  const { login, verify2FA, loginDemo, backendDown } = useAuth();
  const navigate = useNavigate();

  const handleDemoLogin = () => {
    if (loginDemo) loginDemo('admin');
    navigate('/dashboard?view=interactive');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(email, password);
    if (result.success && result.requires_2fa) {
      setTwoFaToken(result.challenge_token);
    } else if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  const handle2FASubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await verify2FA(twoFaToken, twoFaCode);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[#0A0A0B] relative overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center opacity-10" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1610793148376-2b2b64b1bbb6?w=800&q=80')` }} />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B] via-[#0A0A0B]/95 to-[#0A0A0B]/80" />

      <div className="w-full max-w-md relative z-10">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 bg-[#0066FF] rounded-xl flex items-center justify-center">
            <Truck className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Transporter-Pro</h1>
        </div>

        <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-8">
          {twoFaToken ? (
            <>
              <div className="flex items-center gap-2 mb-2">
                <KeyRound className="w-5 h-5 text-[#0066FF]" />
                <h2 className="text-2xl font-bold text-white">{t('auth.twoFaTitle', "Vérification 2FA")}</h2>
              </div>
              <p className="text-zinc-400 mb-6 text-sm">
                Un code à 6 chiffres a été envoyé à <strong className="text-white">{email}</strong>. Il expire dans 10 minutes.
              </p>
              {error && (
                <div className="flex items-center gap-2 p-3 mb-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400" data-testid="login-2fa-error">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" /> <span className="text-sm">{error}</span>
                </div>
              )}
              <form onSubmit={handle2FASubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>{t('auth.twoFaCode', "Code à 6 chiffres")}</Label>
                  <Input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={twoFaCode}
                    onChange={(e) => setTwoFaCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    required
                    autoFocus
                    data-testid="login-2fa-code"
                    className="h-14 bg-[#0A0A0B] border-[#27272A] text-center font-mono text-2xl tracking-[0.5em]"
                  />
                </div>
                <Button type="submit" disabled={loading || twoFaCode.length !== 6} data-testid="login-2fa-submit" className="w-full h-12 bg-[#0066FF] hover:bg-[#0052CC] text-white font-semibold">
                  {loading ? 'Vérification…' : 'Valider le code'}
                </Button>
                <button
                  type="button"
                  onClick={() => { setTwoFaToken(''); setTwoFaCode(''); setError(''); }}
                  className="w-full text-xs text-zinc-500 hover:text-zinc-300"
                  data-testid="login-2fa-cancel"
                >
                  ← Recommencer la connexion
                </button>
              </form>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-bold mb-2 text-white">Connexion</h2>
              <p className="text-zinc-400 mb-6">{t('auth.accessDashboard', "Accédez à votre tableau de bord")}</p>

              {error && (
                <div className="flex items-center gap-2 p-3 mb-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400" data-testid="login-error">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" required data-testid="login-email-input" className="h-12 bg-[#0A0A0B] border-[#27272A]" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Mot de passe</Label>
                    <Link to="/forgot-password" className="text-xs text-[#0066FF] hover:underline" data-testid="forgot-password-link">
                      Mot de passe oublié ?
                    </Link>
                  </div>
                  <div className="relative">
                    <Input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required data-testid="login-password-input" className="h-12 bg-[#0A0A0B] border-[#27272A] pr-12" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white">
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                <Button type="submit" disabled={loading} data-testid="login-submit-btn" className="w-full h-12 bg-[#0066FF] hover:bg-[#0052CC] text-white font-semibold">
                  {loading ? 'Connexion...' : 'Se connecter'}
                </Button>

                {backendDown && (
                  <>
                    <div className="relative my-4">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-[#27272A]" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-[#121214] px-2 text-zinc-500 font-medium">mode direct</span>
                      </div>
                    </div>

                    <Button
                      type="button"
                      onClick={handleDemoLogin}
                      className="w-full h-12 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-800 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 border border-blue-400/30"
                    >
                      <Sparkles className="w-5 h-5 text-amber-300" />
                      Accéder au Tableau de Bord (Mode Démo)
                    </Button>
                  </>
                )}
              </form>

              <div className="mt-6 text-center text-sm text-zinc-400">
                Pas encore de compte ?{' '}
                <Link to="/register" className="text-[#0066FF] hover:underline" data-testid="register-link">{t('auth.createAccount', "Créer un compte")}</Link>
              </div>
            </>
          )}
        </div>

        <div className="mt-4 text-center text-xs text-zinc-500">
          <p>{twoFaToken ? 'Saisissez le code reçu par email' : ''}</p>
        </div>
      </div>
    </div>
  );
};

export const RegisterPage = () => {
  const { t } = useI18n();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('admin');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [emailExists, setEmailExists] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const [siret, setSiret] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [tvaIntra, setTvaIntra] = useState('');
  const [address, setAddress] = useState('');
  const [siretLoading, setSiretLoading] = useState(false);
  const [siretValid, setSiretValid] = useState(null);

  const API_URL = process.env.REACT_APP_BACKEND_URL;

  const handleVerifySiret = async () => {
    if (siret.replace(/\s/g, '').length < 14) return;
    setSiretLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/verify-siret/${siret.replace(/\s/g, '')}`);
      const data = await res.json();
      setSiretValid(data.valid);
      if (data.valid) {
        if (data.company_name) setCompanyName(data.company_name);
        if (data.address) setAddress(data.address);
      } else {
        setError(data.error || 'SIRET invalide — vérifiez le numéro');
        setSiretValid(false);
      }
    } catch {
      setError('Impossible de vérifier le SIRET. Réessayez.');
      setSiretValid(false);
    }
    setSiretLoading(false);
  };

  const handleStep1 = async (e) => {
    e.preventDefault();
    setError('');
    setEmailExists(false);
    setLoading(true);
    const result = await register(email, password, name, role);
    if (result.success) {
      if (role === 'admin') {
        setStep(2);
      } else {
        setStep(3);
        const stripeLink = 'https://buy.stripe.com/test_3cIeVebks9bqggLacO7IY07';
        const params = new URLSearchParams({ prefilled_email: email });
        if (result.user?.id) params.set('client_reference_id', result.user.id);
        window.location.href = `${stripeLink}?${params.toString()}`;
      }
    } else {
      if (result.error?.toLowerCase().includes('already') || result.error?.toLowerCase().includes('déjà')) {
        setEmailExists(true);
        setError('');
      } else {
        setError(result.error);
      }
    }
    setLoading(false);
  };

  const handleStep2 = async (e) => {
    e.preventDefault();
    if (!companyName || !siret || !address) {
      setError('Veuillez remplir tous les champs obligatoires');
      return;
    }
    if (siretValid !== true) {
      setError('Veuillez vérifier votre SIRET avant de continuer');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await fetch(`${API_URL}/api/onboarding/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('tp_access_token')}` },
        body: JSON.stringify({ company_name: companyName, siret: siret.replace(/\s/g, ''), tva_intra: tvaIntra, address })
      });
      setStep(3);
      const stripeLink = 'https://buy.stripe.com/test_3cIeVebks9bqggLacO7IY07';
      const userId = localStorage.getItem('tp_user_id') || '';
      const params = new URLSearchParams({ prefilled_email: email });
      if (userId) params.set('client_reference_id', userId);
      window.location.href = `${stripeLink}?${params.toString()}`;
    } catch {
      setError('Erreur serveur. Réessayez.');
    }
    setLoading(false);
  };

  const siretIsValid = siretValid === true;
  const canSubmitStep2 = siretIsValid && companyName && address;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[#0A0A0B] relative overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center opacity-10" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1610793148376-2b2b64b1bbb6?w=800&q=80')` }} />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B] via-[#0A0A0B]/95 to-[#0A0A0B]/80" />

      <div className="w-full max-w-md relative z-10 py-10">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 bg-[#0066FF] rounded-xl flex items-center justify-center">
            <Truck className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Transporter-Pro</h1>
        </div>

        {role === 'admin' && (
          <div className="flex items-center justify-center gap-2 mb-6">
            {[1, 2, 3].map(s => (
              <div key={s} className={`h-1.5 rounded-full transition-all ${s <= step ? 'bg-[#0066FF] w-8' : 'bg-zinc-700 w-4'}`} />
            ))}
            <span className="text-[10px] text-zinc-600 ml-2">Étape {step}/3</span>
          </div>
        )}

        <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-8">
          {step === 1 && (
            <>
              <h2 className="text-2xl font-bold mb-2 text-white">{t('auth.createAccount', "Créer un compte")}</h2>
              <p className="text-zinc-400 mb-6 text-sm">{t('auth.trialLine', "30 jours d'essai gratuit")}</p>

              {emailExists && (
                <div className="flex items-center gap-2 p-3 mb-4 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-300" data-testid="email-exists-alert">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm">{t('auth.emailUsed', "Cet email est déjà utilisé.")}  <Link to="/login" className="text-[#0066FF] underline font-medium">Se connecter</Link></span>
                </div>
              )}
              {error && (
                <div className="flex items-center gap-2 p-3 mb-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400" data-testid="register-error">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              <form onSubmit={handleStep1} className="space-y-4">
                <div className="space-y-2">
                  <Label>Nom complet</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jean Dupont" required data-testid="register-name-input" className="h-12 bg-[#0A0A0B] border-[#27272A]" />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setEmailExists(false); }} placeholder="email@example.com" required data-testid="register-email-input" className="h-12 bg-[#0A0A0B] border-[#27272A]" />
                </div>
                <div className="space-y-2">
                  <Label>Mot de passe</Label>
                  <div className="relative">
                    <Input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required data-testid="register-password-input" className="h-12 bg-[#0A0A0B] border-[#27272A] pr-12" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white">
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Type de compte</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => setRole('admin')} data-testid="register-role-admin" className={`h-12 rounded-lg border transition-colors text-sm ${role === 'admin' ? 'bg-[#0066FF]/10 border-[#0066FF] text-[#0066FF]' : 'bg-[#0A0A0B] border-[#27272A] text-zinc-400'}`}>Transporteur</button>
                    <button type="button" onClick={() => setRole('client')} data-testid="register-role-client" className={`h-12 rounded-lg border transition-colors text-sm ${role === 'client' ? 'bg-[#0066FF]/10 border-[#0066FF] text-[#0066FF]' : 'bg-[#0A0A0B] border-[#27272A] text-zinc-400'}`}>Client / Chargeur</button>
                  </div>
                </div>
                <Button type="submit" disabled={loading} data-testid="register-submit-btn" className="w-full h-12 bg-[#0066FF] hover:bg-[#0052CC] text-white font-semibold">
                  {loading ? 'Création...' : 'Continuer →'}
                </Button>
              </form>
              <div className="mt-6 text-center text-sm text-zinc-400">
                Déjà un compte ? <Link to="/login" className="text-[#0066FF] hover:underline" data-testid="login-link">Se connecter</Link>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="text-2xl font-bold mb-2 text-white">Votre entreprise</h2>
              <p className="text-zinc-400 mb-6 text-sm">{t('auth.siretRequired', "Vérification SIRET obligatoire")}</p>
              {error && (
                <div className="flex items-center gap-2 p-3 mb-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400" data-testid="register-kyb-error">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm">{error}</span>
                </div>
              )}
              <form onSubmit={handleStep2} className="space-y-4">
                <div className="space-y-2">
                  <Label>{t('auth.siretNumber', "Numéro de SIRET *")}</Label>
                  <div className="flex gap-2">
                    <Input value={siret} onChange={(e) => { setSiret(e.target.value); setSiretValid(null); setError(''); }} placeholder="123 456 789 00012" required data-testid="register-siret-input" className={`h-12 bg-[#0A0A0B] flex-1 ${siretValid === true ? 'border-green-500' : siretValid === false ? 'border-red-500' : 'border-[#27272A]'}`} />
                    <Button type="button" onClick={handleVerifySiret} disabled={siretLoading || siret.replace(/\s/g, '').length < 14} variant="outline" className="h-12 border-[#27272A] px-4" data-testid="verify-siret-btn">
                      {siretLoading ? '...' : 'Vérifier'}
                    </Button>
                  </div>
                  {siretValid === true && <p className="text-xs text-green-400">{t('auth.siretValid', "SIRET vérifié")}</p>}
                  {siretValid === false && <p className="text-xs text-red-400">{t('auth.siretInvalid', "SIRET invalide — corrigez et revérifiez")}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Nom de l'entreprise *</Label>
                  <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Transport Express SARL" required data-testid="register-company-name" className="h-12 bg-[#0A0A0B] border-[#27272A]" />
                </div>
                <div className="space-y-2">
                  <Label>N° TVA Intracommunautaire</Label>
                  <Input value={tvaIntra} onChange={(e) => setTvaIntra(e.target.value)} placeholder="FR12345678901" data-testid="register-tva-input" className="h-12 bg-[#0A0A0B] border-[#27272A]" />
                </div>
                <div className="space-y-2">
                  <Label>{t('auth.hqAddress', "Adresse du siège *")}</Label>
                  <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="12 Rue de la Logistique, 75008 Paris" required data-testid="register-address-input" className="h-12 bg-[#0A0A0B] border-[#27272A]" />
                </div>
                <Button type="submit" disabled={loading || !canSubmitStep2} data-testid="register-kyb-submit" className={`w-full h-12 rounded-xl font-semibold ${canSubmitStep2 ? 'bg-[#0066FF] hover:bg-[#0052CC] text-white' : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'}`}>
                  {loading ? 'Validation...' : 'Valider et activer l\'essai →'}
                </Button>
                <p className="text-[10px] text-zinc-600 text-center">{t('auth.stripeRedirect', "Redirection Stripe — CB requise, débit 0€ pendant 30 jours.")}</p>
              </form>
            </>
          )}

          {step === 3 && (
            <div className="text-center py-8">
              <div className="w-10 h-10 border-2 border-[#0066FF] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-white font-semibold">Redirection vers Stripe...</p>
              <p className="text-xs text-zinc-500 mt-2">{t('auth.trialActivation', "Activation de votre essai gratuit de 30 jours.")}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
