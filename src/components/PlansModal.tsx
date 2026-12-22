import React, { useState } from 'react';
import { Check, Crown, Sparkles, ShieldCheck, Zap, X, Clock } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { BillingCycle, PlanId, SubscriptionState } from '../types/subscription';
import { SubscriptionCheckoutModal } from './SubscriptionCheckoutModal';
import { SubscriptionManagementCard } from './SubscriptionManagementCard';

interface PlansModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPlan: string;
  subscription: SubscriptionState;
  onSubscriptionUpdated: (sub: SubscriptionState) => void;
}

export const PlansModal: React.FC<PlansModalProps> = ({
  isOpen,
  onClose,
  currentPlan,
  subscription,
  onSubscriptionUpdated,
}) => {
  const { language } = useLanguage();
  const [billingInterval, setBillingInterval] = useState<BillingCycle>('annual');
  const [checkoutPlanId, setCheckoutPlanId] = useState<PlanId | null>(null);

  if (!isOpen) return null;

  const currencySymbol = language === 'en' ? '$' : language === 'es' ? '€' : 'R$';
  const intervalLabel = language === 'en' ? (billingInterval === 'annual' ? '/mo (billed annually)' : '/month') : language === 'es' ? (billingInterval === 'annual' ? '/mes (facturado anual)' : '/mes') : billingInterval === 'annual' ? '/mês (cobrado anualmente)' : '/mês';

  const plans: Array<{
    id: PlanId;
    name: string;
    price: string;
    desc: string;
    badge: string | null;
    features: string[];
    cta: string;
  }> = [
    {
      id: 'essencial',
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
      cta: language === 'en' ? 'Start 14-Day Free Trial' : language === 'es' ? 'Iniciar Prueba Gratuita de 14 Días' : 'Iniciar Teste Grátis de 14 Dias',
    },
    {
      id: 'profissional',
      name: language === 'en' ? 'Professional Plan' : language === 'es' ? 'Plan Profesional' : 'Plano Profissional',
      price: billingInterval === 'annual' ? (language === 'en' ? '39' : language === 'es' ? '35' : '159') : (language === 'en' ? '59' : language === 'es' ? '49' : '197'),
      desc: language === 'en' ? 'Complete clinical suite with AI Copilot & Active Quantum Emitter.' : language === 'es' ? 'Suite clínica completa con Copiloto IA y Emisor Activo.' : 'Suite clínica completa com Copiloto IA de Escuta Ativa & Emissor Quântico.',
      badge: language === 'en' ? 'Most Popular' : language === 'es' ? 'Más Popular' : 'Mais Popular',
      features: [
        language === 'en' ? 'Unlimited active quantum rooms' : language === 'es' ? 'Salas cuánticas ilimitadas' : 'Salas quânticas ilimitadas',
        language === 'en' ? 'AI Voice Copilot & Auto-extraction' : language === 'es' ? 'Copiloto de Voz IA y auto-extracción' : 'Copiloto IA de Escuta Ativa & Voz',
        language === 'en' ? 'Automatic Anti-Catharsis Protocol' : language === 'es' ? 'Protocolo Anti-Catarsis automático' : 'Protocolo Anti-Catarsis Automático',
        language === 'en' ? 'Quantum Emitter (Solfeggio + Grabovoi)' : language === 'es' ? 'Emisor Quántico (Solfeggio + Grabovoi)' : 'Emissor Quântico Sonoro (Solfeggio + Grabovoi)',
        language === 'en' ? 'Google Calendar & .ics Sync' : language === 'es' ? 'Sincronización Google Calendar y .ics' : 'Sincronização com Google Calendar & .ics',
        language === 'en' ? 'Clinic branding on reports' : language === 'es' ? 'Marca de clínica en reportes' : 'Relatórios com logo da clínica',
      ],
      cta: language === 'en' ? 'Start 14-Day Free Trial' : language === 'es' ? 'Iniciar Prueba Gratuita de 14 Días' : 'Iniciar Teste Grátis de 14 Dias',
    },
    {
      id: 'clinica',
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
      cta: language === 'en' ? 'Start 14-Day Free Trial' : language === 'es' ? 'Iniciar Prueba Gratuita de 14 Días' : 'Iniciar Teste Grátis de 14 Dias',
    },
  ];

  const handleCancelSubscription = () => {
    const confirmMsg = language === 'en'
      ? 'Are you sure you want to cancel your subscription? You will not be charged if you cancel during the trial.'
      : language === 'es'
      ? '¿Estás seguro de que deseas cancelar tu suscripción? No se te cobrará si cancelas durante la prueba.'
      : 'Tem certeza que deseja cancelar sua assinatura? Você não será cobrado(a) se cancelar agora durante o período de teste.';
    
    if (window.confirm(confirmMsg)) {
      const updated: SubscriptionState = {
        ...subscription,
        status: 'canceled',
        cancelAtPeriodEnd: true,
      };
      onSubscriptionUpdated(updated);
    }
  };

  const handleReactivate = () => {
    const updated: SubscriptionState = {
      ...subscription,
      status: 'active',
      cancelAtPeriodEnd: false,
    };
    onSubscriptionUpdated(updated);
  };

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
                {language === 'en' ? 'Maestro Quantum Subscription & Asaas Plans' : language === 'es' ? 'Planes de Suscripción y Asaas Maestro Cuántico' : 'Planos & Assinaturas Maestro Quântico'}
              </h2>
              <p className="text-xs text-[#F59E0B] font-mono">
                {language === 'en' ? '14-day free trial on all plans — no commitment' : language === 'es' ? '14 días de prueba gratuita en todos los planes' : '14 dias de teste grátis em todos os planos · Cancele quando quiser'}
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
          {/* Subscription Management Card (if active/trialing/canceled) */}
          {subscription.status !== 'none' && (
            <SubscriptionManagementCard
              subscription={subscription}
              onOpenPlans={() => {}}
              onCancelSubscription={handleCancelSubscription}
              onReactivateSubscription={handleReactivate}
            />
          )}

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
            <p className="text-xs text-[#16A34A] font-semibold inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {language === 'en' ? 'Includes 14-day free trial on all plans' : language === 'es' ? 'Incluye 14 días de prueba gratuita' : '✨ Inclui 14 dias de teste grátis em qualquer plano selecionado'}
            </p>
          </div>

          {/* Plans Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {plans.map((plan) => {
              const isCurrent = subscription.planId === plan.id && subscription.status !== 'canceled';
              const isPopular = plan.id === 'profissional';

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
                      onClick={() => setCheckoutPlanId(plan.id)}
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
                          {language === 'en' ? 'Current Plan' : language === 'es' ? 'Plan Actual' : 'Plano Atual'}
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
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#FAF8F5] border-t border-[#E2E8F0] flex items-center justify-between shrink-0">
          <span className="text-[11px] text-[#64748B]">
            Maestro Quântico · Cobrança Recorrente Asaas (Cartão, Pix e Boleto)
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

      {/* Checkout Modal */}
      {checkoutPlanId && (
        <SubscriptionCheckoutModal
          isOpen={true}
          onClose={() => setCheckoutPlanId(null)}
          selectedPlanId={checkoutPlanId}
          billingCycle={billingInterval}
          onSubscriptionUpdated={(sub) => {
            onSubscriptionUpdated(sub);
            setCheckoutPlanId(null);
          }}
        />
      )}
    </div>
  );
};
