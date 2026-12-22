import React, { useState } from 'react';
import { Crown, Sparkles, ShieldCheck, Clock, ArrowRight } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { SubscriptionState, PlanId, BillingCycle } from '../types/subscription';
import { SubscriptionCheckoutModal } from './SubscriptionCheckoutModal';

interface TrialExpiredModalProps {
  subscription: SubscriptionState;
  onSubscriptionUpdated: (sub: SubscriptionState) => void;
  onLogout: () => void;
}

export const TrialExpiredModal: React.FC<TrialExpiredModalProps> = ({
  subscription,
  onSubscriptionUpdated,
  onLogout,
}) => {
  const { language } = useLanguage();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<PlanId>('profissional');

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white border border-[#D97706]/40 rounded-2xl shadow-[0_24px_80px_rgba(217,119,6,0.3)] w-full max-w-xl overflow-hidden text-center p-6 sm:p-8 space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-[#D97706]/20 border border-[#D97706]/40 text-[#D97706] flex items-center justify-center mx-auto shadow-inner">
          <Clock className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h2 className="font-serif text-2xl font-bold text-[#0F172A]">
            {language === 'en' ? 'Your 14-Day Free Trial Has Ended' : language === 'es' ? 'Tu Periodo de Prueba de 14 Días Ha Finalizado' : 'Seu Período de Teste Grátis de 14 Dias Terminou'}
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed max-w-md mx-auto">
            {language === 'en'
              ? 'To continue accessing your clinical records, active quantum rooms, and advanced radionic tools, please select your plan and set up billing via Asaas.'
              : language === 'es'
              ? 'Para continuar accediendo a tus registros clínicos y herramientas radiónicas, selecciona tu plan y configura el pago en Asaas.'
              : 'Para continuar acessando seus prontuários clínicos, salas quânticas ativas e ferramentas radiônicas, escolha seu plano e informe os dados de pagamento no Asaas. Seus dados e pacientes estão seguros e intactos.'}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] text-xs font-semibold">
          🛡️ {language === 'en' ? 'All your clinical data and patient records are 100% safe.' : language === 'es' ? 'Todos tus datos clínicos están 100% seguros.' : 'Nenhum dado ou prontuário foi apagado. Seus registros aguardam a ativação da assinatura.'}
        </div>

        <div className="space-y-3 pt-2">
          <button
            type="button"
            onClick={() => setIsCheckoutOpen(true)}
            className="w-full py-3.5 px-4 bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-sm rounded-xl shadow-lg transition-all cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <Crown className="w-5 h-5 text-white" />
            <span>{language === 'en' ? 'Choose Plan & Subscribe via Asaas' : language === 'es' ? 'Elegir Plan y Suscribirse' : 'Escolher Plano & Assinar com Asaas'}</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="text-xs font-medium text-[#64748B] hover:text-[#0F172A] underline cursor-pointer"
          >
            {language === 'en' ? 'Sign out / Log in with another account' : language === 'es' ? 'Cerrar sesión' : 'Sair da conta / Entrar com outro e-mail'}
          </button>
        </div>
      </div>

      {isCheckoutOpen && (
        <SubscriptionCheckoutModal
          isOpen={true}
          onClose={() => setIsCheckoutOpen(false)}
          selectedPlanId={selectedPlanId}
          billingCycle="annual"
          onSubscriptionUpdated={(sub) => {
            onSubscriptionUpdated(sub);
            setIsCheckoutOpen(false);
          }}
        />
      )}
    </div>
  );
};
