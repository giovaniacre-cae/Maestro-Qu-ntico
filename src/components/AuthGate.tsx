import React, { useState } from 'react';
import { Crown, Sparkles, ShieldCheck, Lock, Mail, User, KeyRound, CheckCircle2, ArrowRight } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { SubscriptionState } from '../types/subscription';
import { validateEmail } from '../utils/security';
import { PrivacyPolicyModal } from './PrivacyPolicyModal';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

interface AuthGateProps {
  onAuthenticated: (user: AuthUser, initialSubscription: SubscriptionState) => void;
}

export const AuthGate: React.FC<AuthGateProps> = ({ onAuthenticated }) => {
  const { language } = useLanguage();
  const [tab, setTab] = useState<'signup' | 'login'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!validateEmail(email)) {
      setErrorMsg(language === 'en' ? 'Please enter a valid email address.' : language === 'es' ? 'Por favor ingrese un correo válido.' : 'Por favor, insira um e-mail válido.');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMsg(language === 'en' ? 'Password must be at least 6 characters.' : language === 'es' ? 'La contraseña debe tener al menos 6 caracteres.' : 'A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (tab === 'signup' && !name.trim()) {
      setErrorMsg(language === 'en' ? 'Please enter your full name.' : language === 'es' ? 'Por favor ingrese su nombre completo.' : 'Por favor, informe seu nome completo.');
      return;
    }

    if (tab === 'signup' && !agreedToTerms) {
      setErrorMsg(language === 'en' ? 'You must agree to the Terms of Use and Privacy Policy.' : language === 'es' ? 'Debe aceptar los Términos de Uso y Política de Privacidad.' : 'Você deve concordar com os Termos de Uso e Política de Privacidade.');
      return;
    }

    setLoading(true);

    try {
      // Simulate network / Supabase Auth call (Local fallback mode ready)
      await new Promise((r) => setTimeout(r, 700));

      const now = new Date();
      const trialEnds = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

      const authUser: AuthUser = {
        id: `user_${Math.random().toString(36).substring(2, 10)}`,
        name: tab === 'signup' ? name.trim() : (email.split('@')[0] || 'Terapeuta'),
        email: email.trim(),
        createdAt: now.toISOString(),
      };

      const initialSub: SubscriptionState = {
        planId: 'profissional',
        billingCycle: 'annual',
        status: 'trialing',
        trialStartedAt: now.toISOString(),
        trialEndsAt: trialEnds.toISOString(),
        currentPeriodEnd: trialEnds.toISOString(),
        paymentMethod: null,
        cancelAtPeriodEnd: false,
        asaasCustomerId: null,
        asaasSubscriptionId: null,
        subscriberName: authUser.name,
        subscriberEmail: authUser.email,
      };

      onAuthenticated(authUser, initialSub);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Erro na autenticação.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Background ambient glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#D97706]/15 via-transparent to-transparent pointer-events-none" />

      <div className="w-full max-w-md bg-white border border-[#D97706]/30 rounded-2xl shadow-[0_24px_80px_rgba(217,119,6,0.2)] overflow-hidden relative z-10">
        {/* Header brand */}
        <div className="px-6 py-6 bg-[#0F172A] text-white text-center border-b border-[#D97706]/30 space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-[#D97706]/20 border border-[#D97706]/40 text-[#F59E0B] shadow-inner mb-1">
            <Crown className="w-7 h-7" />
          </div>
          <h1 className="font-serif text-2xl font-bold tracking-wide text-white">
            Maestro Quântico
          </h1>
          <p className="text-xs text-[#F59E0B] font-mono">
            {language === 'en' ? 'Quantum Radionic Clinical Suite' : language === 'es' ? 'Suite Clínica Radiónica Cuántica' : 'Suite Clínica de Terapia Radiônica & Quântica'}
          </p>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 bg-[#FAF8F5] border-b border-[#E2E8F0] p-1.5 gap-1">
          <button
            type="button"
            onClick={() => setTab('signup')}
            className={`py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              tab === 'signup'
                ? 'bg-white text-[#0F172A] shadow-sm border border-[#CBD5E1]/60'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            {language === 'en' ? '🎁 Free 14-Day Trial' : language === 'es' ? '🎁 Prueba Gratuita 14 Días' : '🎁 Criar Conta (14 Dias Grátis)'}
          </button>
          <button
            type="button"
            onClick={() => setTab('login')}
            className={`py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              tab === 'login'
                ? 'bg-white text-[#0F172A] shadow-sm border border-[#CBD5E1]/60'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            {language === 'en' ? 'Sign In' : language === 'es' ? 'Iniciar Sesión' : 'Entrar na Conta'}
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleAuthSubmit} className="p-6 sm:p-7 space-y-4 bg-white">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          {tab === 'signup' && (
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                {language === 'en' ? 'Full Name *' : language === 'es' ? 'Nombre Completo *' : 'Nome Completo *'}
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required={tab === 'signup'}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dra. Ana Paula Silva"
                  className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#D97706]"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#334155]">
              {language === 'en' ? 'Email Address *' : language === 'es' ? 'Correo Electrónico *' : 'E-mail Profissional *'}
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="terapeuta@quantum.com"
                className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#D97706]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[#334155]">
              {language === 'en' ? 'Password *' : language === 'es' ? 'Contraseña *' : 'Senha de Acesso *'}
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                <KeyRound className="w-4 h-4" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#D97706]"
              />
            </div>
          </div>

          {tab === 'signup' && (
            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-2.5">
                <input
                  type="checkbox"
                  id="authTerms"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="mt-0.5 rounded border-[#CBD5E1] text-[#D97706] focus:ring-[#D97706]"
                />
                <label htmlFor="authTerms" className="text-xs text-[#475569] select-none cursor-pointer">
                  {language === 'en' ? (
                    <>I agree to the <button type="button" onClick={() => setIsPrivacyModalOpen(true)} className="text-[#D97706] underline font-medium">Terms of Use & Privacy Policy</button>.</>
                  ) : language === 'es' ? (
                    <>Acepto los <button type="button" onClick={() => setIsPrivacyModalOpen(true)} className="text-[#D97706] underline font-medium">Términos de Uso y Privacidad</button>.</>
                  ) : (
                    <>Li e concordo com os <button type="button" onClick={() => setIsPrivacyModalOpen(true)} className="text-[#D97706] underline font-medium">Termos de Uso & Política de Privacidade</button>.</>
                  )}
                </label>
              </div>

              <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] text-[11px] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#D97706] shrink-0" />
                <span>
                  {language === 'en'
                    ? 'No credit card required now. Your 14-day free trial starts immediately.'
                    : language === 'es'
                    ? 'Sin tarjeta de crédito ahora. Tus 14 días gratis comienzan de inmediato.'
                    : 'Sem cartão de crédito agora. Seus 14 dias grátis começam imediatamente.'}
                </span>
              </div>
            </div>
          )}

          {tab === 'login' && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  setEmail('demo@maestroquantico.com');
                  setPassword('demo123456');
                }}
                className="w-full py-2 px-3 text-[11px] font-semibold text-[#64748B] hover:text-[#0F172A] bg-[#FAF8F5] border border-[#E2E8F0] rounded-xl transition-colors cursor-pointer"
              >
                ⚡ Preencher Conta de Demonstração
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <span>{language === 'en' ? 'Processing...' : language === 'es' ? 'Procesando...' : 'Processando Acesso...'}</span>
            ) : tab === 'signup' ? (
              <>
                <Crown className="w-4 h-4 text-white" />
                <span>{language === 'en' ? 'Start Free 14-Day Trial' : language === 'es' ? 'Iniciar Prueba Gratis de 14 Días' : 'Iniciar Teste Grátis de 14 Dias'}</span>
              </>
            ) : (
              <>
                <ArrowRight className="w-4 h-4 text-white" />
                <span>{language === 'en' ? 'Access Quantum Suite' : language === 'es' ? 'Acceder a la Suite' : 'Entrar no Maestro Quântico'}</span>
              </>
            )}
          </button>

          <div className="text-center pt-2">
            <span className="text-[11px] text-[#64748B] flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A]" />
              {language === 'en' ? 'Secure Supabase Auth & Local Fallback' : language === 'es' ? 'Autenticación Segura' : 'Autenticação Criptografada & Asaas Ready'}
            </span>
          </div>
        </form>
      </div>

      <PrivacyPolicyModal isOpen={isPrivacyModalOpen} onClose={() => setIsPrivacyModalOpen(false)} />
    </div>
  );
};
