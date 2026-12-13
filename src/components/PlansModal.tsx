import React, { useState } from 'react';
import { Check, Crown, Sparkles, ShieldCheck, Zap, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface PlansModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPlan: string;
  onSelectPlan: (planId: string) => void;
}

export const PlansModal: React.FC<PlansModalProps> = ({
  isOpen,
  onClose,
  currentPlan,
  onSelectPlan,
}) => {
  const { language, t } = useLanguage();
  const [billingInterval, setBillingInterval] = useState<'monthly' | 'annual'>('annual');

  if (!isOpen) return null;

  const currencySymbol = language === 'en' ? '$' : language === 'es' ? '€' : 'R$';
  const intervalLabel = language === 'en' ? (billingInterval === 'annual' ? '/mo (billed annually)' : '/month') : language === 'es' ? (billingInterval === 'annual' ? '/mes (facturado anual)' : '/mes') : billingInterval === 'annual' ? '/mês (cobrado anualmente)' : '/mês';

  const plans = [
    {
      id: 'essential',
      name: language === 'en' ? 'Essential Plan' : language === 'es' ? 'Plan Esencial' : 'Plano Essencial',
      price: billingInterval === 'annual' ? (language === 'en' ? '19' : language === 'es' ? '17' : '79') : (language === 'en' ? '29' : language === 'es' ? '25' : '97'),
      desc: language === 'en' ? 'For independent therapists starting in quantum radionics.' : language === 'es' ? 'Para terapeutas independientes que inician en radiónica.' : 'Para terapeutas independentes iniciando na radiestesia quântica.',
      badge: null,
      features: [
        language === 'en' ? 'Up to 5 active quantum rooms' : language === 'es' ? 'Hasta 5 salas cuánticas activas' : 'Até 5 salas quânticas ativas',
        language === 'en' ? 'Human & Pet Anamnesis' : language === 'es' ? 'Anamnesis Humana y Pet' : 'Anamnese Humana & Pet',
        language === 'en' ? 'Basic Sensitivity (Bovis + Chakras)' : language === 'es' ? 'Sensibilidad básica (Bovis + Chakras)' : 'Sintonia Básica (Bovis + Chakras)',
        language === 'en' ? 'Library of 61 Radionic Charts' : language === 'es' ? 'Biblioteca de 61 Gráficos Radiónicos' : 'Biblioteca de 61 Gráficos Radiônicos',
        language === 'en' ? 'Local backup and PDF export' : language === 'es' ? 'Respaldo local y exportación PDF' : 'Backup local e exportação em PDF',
      ],
      cta: language === 'en' ? 'Choose Essential' : language === 'es' ? 'Elegir Esencial' : 'Selecionar Essencial',
    },
    {
      id: 'professional',
      name: language === 'en' ? 'Professional Plan' : language === 'es' ? 'Plan Profesional' : 'Plano Profissional',
      price: billingInterval === 'annual' ? (language === 'en' ? '39' : language === 'es' ? '35' : '159') : (language === 'en' ? '59' : language === 'es' ? '49' : '197'),
      desc: language === 'en' ? 'Complete clinical suite with AI Copilot & Active Quantum Emitter.' : language === 'es' ? 'Suite clínica completa con Copiloto IA y Emisor Activo.' : 'Suite clínica completa com Copiloto IA de Escuta Ativa e Emissor Quântico.',
      badge: language === 'en' ? 'Most Popular' : language === 'es' ? 'Más Popular' : 'Mais Popular',
      features: [
        language === 'en' ? 'Unlimited active quantum rooms' : language === 'es' ? 'Salas cuánticas ilimitadas' : 'Salas quânticas ilimitadas',
        language === 'en' ? 'AI Voice Copilot & Auto-extraction' : language === 'es' ? 'Copiloto de Voz IA y auto-extracción' : 'Copiloto IA de Escuta Ativa & Voz',
        language === 'en' ? 'Automatic Anti-Catharsis Protocol' : language === 'es' ? 'Protocolo Anti-Catarsis automático' : 'Protocolo Anti-Catarsis Automático',
        language === 'en' ? 'Quantum Emitter (Solfeggio + Grabovoi)' : language === 'es' ? 'Emisor Quántico (Solfeggio + Grabovoi)' : 'Emissor Quântico Sonoro (Solfeggio + Grabovoi)',
        language === 'en' ? 'Google Calendar & .ics Sync' : language === 'es' ? 'Sincronización Google Calendar y .ics' : 'Sincronização com Google Calendar & .ics',
        language === 'en' ? 'Clinic branding on reports' : language === 'es' ? 'Marca de clínica en reportes' : 'Relatórios com logo da clínica',
      ],
      cta: language === 'en' ? 'Choose Professional' : language === 'es' ? 'Elegir Profesional' : 'Selecionar Profissional',
    },
    {
      id: 'master',
      name: language === 'en' ? 'Master / Enterprise Plan' : language === 'es' ? 'Plan Master / Empresa' : 'Plano Master / Clínica & Empresarial',
      price: billingInterval === 'annual' ? (language === 'en' ? '69' : language === 'es' ? '59' : '279') : (language === 'en' ? '99' : language === 'es' ? '89' : '347'),
      desc: language === 'en' ? 'Full corporate module, multi-language & advanced clinic records.' : language === 'es' ? 'Módulo corporativo completo, multi-idioma y registros avanzados.' : 'Módulo corporativo completo, multi-idioma (PT/EN/ES) e diário clínico.',
      badge: language === 'en' ? 'Ultimate Clinic' : language === 'es' ? 'Clínica Máxima' : 'Clínica & Negócios',
      features: [
        language === 'en' ? 'Everything in Professional' : language === 'es' ? 'Todo lo del plan Profesional' : 'Tudo do Plano Profissional',
        language === 'en' ? '🏢 Corporate Radiesthesia & Geobiology' : language === 'es' ? '🏢 Radiónica Empresarial y Geobiología' : '🏢 Radiestesia Empresarial & Geobiologia',
        language === 'en' ? 'Multi-language support (PT/EN/ES)' : language === 'es' ? 'Soporte multi-idioma (PT/EN/ES)' : 'Suporte multi-idioma (PT / EN / ES)',
        language === 'en' ? 'Clinical Diary & Dreams AI Analysis' : language === 'es' ? 'Diario clínico y análisis de sueños IA' : 'Diário Clínico & Sonhos com IA',
        language === 'en' ? 'Priority VIP Support' : language === 'es' ? 'Soporte VIP prioritario' : 'Suporte VIP Prioritário',
      ],
      cta: language === 'en' ? 'Choose Master' : language === 'es' ? 'Elegir Master' : 'Selecionar Master',
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Planos de Assinatura Maestro Quântico"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white border border-[#D97706]/40 rounded-2xl shadow-[0_24px_80px_rgba(217,119,6,0.2)] w-full max-w-5xl flex flex-col overflow-hidden max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-5 bg-[#0F172A] text-white flex items-center justify-between gap-4 shrink-0 border-b border-[#D97706]/40">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-[#D97706]/20 border border-[#D97706]/40 text-[#F59E0B]">
              <Crown className="w-6 h-6" />
            </span>
            <div>
              <h2 className="font-serif text-xl font-bold text-white">
                {language === 'en' ? 'Maestro Quantum Subscription Plans' : language === 'es' ? 'Planes de Suscripción Maestro Cuántico' : 'Planos & Assinaturas Maestro Quântico'}
              </h2>
              <p className="text-xs text-[#F59E0B] font-mono">
                {language === 'en' ? 'Unlock the complete professional suite for radionic therapy' : language === 'es' ? 'Desbloquee la suite profesional completa para terapia radiónica' : 'Desbloqueie a suíte profissional completa para terapia radiônica e quântica'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal de planos"
            className="p-2 text-[#94A3B8] hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-8 bg-[#FAF8F5]">
          {/* Billing Switcher */}
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="inline-flex items-center p-1 bg-white border border-[#CBD5E1] rounded-xl shadow-sm">
              <button
                type="button"
                onClick={() => setBillingInterval('monthly')}
                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  billingInterval === 'monthly'
                    ? 'bg-[#0F172A] text-white shadow'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {language === 'en' ? 'Monthly Billing' : language === 'es' ? 'Facturación Mensual' : 'Cobrança Mensal'}
              </button>
              <button
                type="button"
                onClick={() => setBillingInterval('annual')}
                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  billingInterval === 'annual'
                    ? 'bg-[#0F172A] text-white shadow'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                {language === 'en' ? 'Annual (20% OFF)' : language === 'es' ? 'Anual (20% DTO)' : 'Anual (20% OFF)'}
              </button>
            </div>
          </div>

          {/* Plans Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {plans.map((plan) => {
              const isCurrent = currentPlan === plan.id;
              const isPopular = plan.id === 'professional';

              return (
                <div
                  key={plan.id}
                  className={`bg-white rounded-2xl border p-6 flex flex-col justify-between relative transition-all ${
                    isPopular
                      ? 'border-[#D97706] shadow-[0_12px_40px_rgba(217,119,6,0.12)] ring-2 ring-[#D97706]/20'
                      : 'border-[#E2E8F0] shadow-sm hover:border-[#CBD5E1]'
                  }`}
                >
                  {plan.badge && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-[#D97706] text-white text-[11px] font-bold uppercase tracking-wider rounded-full shadow">
                      {plan.badge}
                    </span>
                  )}

                  <div className="space-y-4">
                    <div>
                      <h3 className="font-serif text-lg font-bold text-[#0F172A]">{plan.name}</h3>
                      <p className="text-xs text-[#64748B] mt-1 min-h-[32px]">{plan.desc}</p>
                    </div>

                    <div className="flex items-baseline gap-1 pt-2 border-t border-[#E2E8F0]">
                      <span className="font-mono text-3xl font-extrabold text-[#0F172A]">
                        {currencySymbol} {plan.price}
                      </span>
                      <span className="text-xs text-[#64748B] font-medium">{intervalLabel}</span>
                    </div>

                    <ul className="space-y-2.5 pt-2">
                      {plan.features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs text-[#45464D]">
                          <Check className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-6 mt-6 border-t border-[#E2E8F0]">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectPlan(plan.id);
                        onClose();
                      }}
                      className={`w-full py-3 px-4 text-xs font-bold rounded-xl transition-all cursor-pointer inline-flex items-center justify-center gap-2 ${
                        isCurrent
                          ? 'bg-[#16A34A] text-white shadow-sm'
                          : isPopular
                          ? 'bg-[#0F172A] text-white hover:bg-[#1E293B] shadow-[0_4px_16px_rgba(15,23,42,0.2)]'
                          : 'bg-[#FAF8F5] text-[#0F172A] border border-[#CBD5E1] hover:bg-[#E2E8F0]'
                      }`}
                    >
                      {isCurrent ? (
                        <>
                          <ShieldCheck className="w-4 h-4 text-white" />
                          {language === 'en' ? 'Active Plan' : language === 'es' ? 'Plan Activo' : 'Plano Ativo'}
                        </>
                      ) : (
                        <>
                          <Zap className="w-4 h-4 text-[#F59E0B]" />
                          {plan.cta}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] text-center space-y-1">
            <p className="text-xs font-semibold text-[#0F172A]">
              {language === 'en' ? 'Need a Custom Enterprise License for your Clinic Network?' : language === 'es' ? '¿Necesita una licencia corporativa para su red de clínicas?' : 'Precisa de uma Licença Corporativa Customizada para sua Rede de Clínicas?'}
            </p>
            <p className="text-xs text-[#64748B]">
              {language === 'en' ? 'Contact support for multi-therapist cloud sync & white-label portals.' : language === 'es' ? 'Contacte a soporte para sincronización multi-terapeuta.' : 'Entre em contato com o suporte para sincronização multi-terapeuta e portais white-label.'}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#FAF8F5] border-t border-[#E2E8F0] flex items-center justify-between shrink-0">
          <span className="text-[11px] text-[#64748B]">
            Maestro Quântico · Gestão de Licenciamento Profissional
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-xl transition-colors cursor-pointer"
          >
            {language === 'en' ? 'Close' : language === 'es' ? 'Cerrar' : 'Fechar'}
          </button>
        </div>
      </div>
    </div>
  );
};
