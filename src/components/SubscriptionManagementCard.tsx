import React from 'react';
import { Crown, AlertTriangle, CheckCircle2, XCircle, Clock, ShieldCheck, RefreshCcw } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { SubscriptionState } from '../types/subscription';

interface SubscriptionManagementCardProps {
  subscription: SubscriptionState;
  onOpenPlans: () => void;
  onCancelSubscription: () => void;
  onReactivateSubscription?: () => void;
}

export const SubscriptionManagementCard: React.FC<SubscriptionManagementCardProps> = ({
  subscription,
  onOpenPlans,
  onCancelSubscription,
  onReactivateSubscription,
}) => {
  const { language } = useLanguage();

  const planNames: Record<string, string> = {
    essencial: language === 'en' ? 'Essential Plan' : language === 'es' ? 'Plan Esencial' : 'Plano Essencial',
    profissional: language === 'en' ? 'Professional Plan' : language === 'es' ? 'Plan Profesional' : 'Plano Profissional',
    clinica: language === 'en' ? 'Master / Enterprise Plan' : language === 'es' ? 'Plan Master / Empresa' : 'Plano Master / Clínica',
  };

  // Calculate days remaining in trial or period
  const calculateDaysRemaining = (endDateStr: string | null) => {
    if (!endDateStr) return 0;
    const diff = new Date(endDateStr).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  const trialDaysLeft = calculateDaysRemaining(subscription.trialEndsAt);
  const periodDaysLeft = calculateDaysRemaining(subscription.currentPeriodEnd);

  return (
    <div className="bg-white border border-[#D97706]/40 rounded-2xl p-6 shadow-[0_12px_40px_rgba(217,119,6,0.1)] space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl bg-[#D97706]/20 border border-[#D97706]/40 text-[#D97706]">
            <Crown className="w-6 h-6" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-serif text-lg font-bold text-[#0F172A]">
                {planNames[subscription.planId] || subscription.planId}
              </h3>
              <span className="text-xs font-mono text-[#64748B] uppercase px-2 py-0.5 rounded bg-[#FAF8F5] border border-[#CBD5E1]">
                {subscription.billingCycle === 'annual' ? (language === 'en' ? 'Annual' : language === 'es' ? 'Anual' : 'Anual') : (language === 'en' ? 'Monthly' : language === 'es' ? 'Mensual' : 'Mensal')}
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              {language === 'en' ? 'Maestro Quantum Professional License & Asaas Billing' : language === 'es' ? 'Licencia Profesional Maestro Cuántico y Facturación Asaas' : 'Licenciamento Profissional Maestro Quântico & Faturamento Asaas'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenPlans}
          className="px-4 py-2.5 text-xs font-bold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-xl transition-colors cursor-pointer inline-flex items-center justify-center gap-2 shrink-0 shadow"
        >
          <RefreshCcw className="w-4 h-4 text-[#F59E0B]" />
          <span>{language === 'en' ? 'Change Plan' : language === 'es' ? 'Cambiar Plan' : 'Alterar / Fazer Upgrade'}</span>
        </button>
      </div>

      {/* Status Badges & Countdown */}
      <div className="space-y-3">
        {subscription.status === 'trialing' && (
          <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            trialDaysLeft <= 2
              ? 'bg-[#FEF2F2] border-red-300 text-red-800'
              : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
          }`}>
            <div className="flex items-center gap-3">
              <Clock className={`w-5 h-5 shrink-0 ${trialDaysLeft <= 2 ? 'text-red-600' : 'text-[#D97706]'}`} />
              <div>
                <div className="font-bold text-xs uppercase tracking-wider">
                  {language === 'en' ? 'Free Trial Period Active' : language === 'es' ? 'Período de Prueba Gratuita Activo' : '🎁 Período de Teste Grátis Ativo'}
                </div>
                <p className="text-xs mt-0.5 opacity-90">
                  {language === 'en'
                    ? `${trialDaysLeft} days remaining in your 14-day free trial. You will not be charged today.`
                    : language === 'es'
                    ? `Quedan ${trialDaysLeft} días de prueba gratuita. No se te cobrará hoy.`
                    : `Restam ${trialDaysLeft} dias do seu período de teste grátis (14 dias). Nenhuma cobrança foi feita hoje.`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onCancelSubscription}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border bg-white hover:bg-black/5 transition-colors cursor-pointer shrink-0 text-red-600 border-red-200"
            >
              {language === 'en' ? 'Cancel Trial' : language === 'es' ? 'Cancelar Prueba' : 'Cancelar Teste Gratuitamente'}
            </button>
          </div>
        )}

        {subscription.status === 'active' && (
          <div className="p-4 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] text-[#166534] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
              <div>
                <div className="font-bold text-xs uppercase tracking-wider">
                  {language === 'en' ? 'Active Subscription' : language === 'es' ? 'Suscripción Activa' : '✅ Assinatura Ativa & Regular'}
                </div>
                <p className="text-xs mt-0.5 text-[#15803D]">
                  {language === 'en'
                    ? `Next renewal period ends on ${new Date(subscription.currentPeriodEnd || '').toLocaleDateString('en-US')}.`
                    : language === 'es'
                    ? `Próxima renovación el ${new Date(subscription.currentPeriodEnd || '').toLocaleDateString('es-ES')}.`
                    : `Próxima renovação automática programada para ${new Date(subscription.currentPeriodEnd || '').toLocaleDateString('pt-BR')}.`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onCancelSubscription}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border bg-white hover:bg-red-50 text-red-600 border-red-200 transition-colors cursor-pointer shrink-0"
            >
              {language === 'en' ? 'Cancel Subscription' : language === 'es' ? 'Cancelar Suscripción' : 'Gerenciar / Cancelar Assinatura'}
            </button>
          </div>
        )}

        {subscription.status === 'past_due' && (
          <div className="p-4 rounded-xl bg-[#FEF2F2] border border-red-300 text-red-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
              <div>
                <div className="font-bold text-xs uppercase tracking-wider">
                  {language === 'en' ? 'Payment Pending / Past Due' : language === 'es' ? 'Pago Pendiente' : '⚠️ Pagamento Pendente / Vencido'}
                </div>
                <p className="text-xs mt-0.5 text-red-700">
                  {language === 'en' ? 'Please update your payment method to maintain uninterrupted access.' : language === 'es' ? 'Por favor actualice su método de pago.' : 'Por favor, regularize sua forma de pagamento via Asaas para manter o acesso completo.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenPlans}
              className="px-3 py-1.5 text-xs font-bold rounded-xl bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer shrink-0"
            >
              {language === 'en' ? 'Regularize Payment' : language === 'es' ? 'Regularizar Pago' : 'Regularizar Agora'}
            </button>
          </div>
        )}

        {subscription.status === 'canceled' && (
          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-[#475569] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <XCircle className="w-5 h-5 text-[#94A3B8] shrink-0" />
              <div>
                <div className="font-bold text-xs uppercase tracking-wider text-[#0F172A]">
                  {language === 'en' ? 'Subscription Canceled' : language === 'es' ? 'Suscripción Cancelada' : 'Assinatura Cancelada'}
                </div>
                <p className="text-xs mt-0.5 text-[#64748B]">
                  {language === 'en' ? 'You can reactivate your subscription at any time.' : language === 'es' ? 'Puedes reactivar tu suscripción en cualquier momento.' : 'O acesso foi encerrado ou finalizado sem custos adicionais.'}
                </p>
              </div>
            </div>

            {onReactivateSubscription && (
              <button
                type="button"
                onClick={onReactivateSubscription}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white transition-colors cursor-pointer shrink-0"
              >
                {language === 'en' ? 'Reactivate Plan' : language === 'es' ? 'Reactivar Plan' : 'Reativar Plano'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Payment Gateway info */}
      <div className="flex items-center justify-between text-xs text-[#64748B] pt-2 border-t border-[#E2E8F0]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
          <span>
            {language === 'en' ? 'Gateway: Asaas (Credit Card, Pix, Boleto)' : language === 'es' ? 'Pasarela: Asaas (Tarjeta, Pix, Boleto)' : 'Gateway Asaas Integrado (Cartão, Pix, Boleto)'}
          </span>
        </div>
        <span className="font-mono text-[11px]">
          ID: {subscription.asaasSubscriptionId || 'sandbox_trial_active'}
        </span>
      </div>
    </div>
  );
};
