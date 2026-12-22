import React, { useState } from 'react';
import { ShieldCheck, CreditCard, QrCode, FileText, X, Sparkles, CheckCircle2, Lock } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { BillingCycle, PaymentMethod, PlanId, SubscriptionState } from '../types/subscription';
import { createAsaasCustomer, createAsaasSubscriptionWithTrial } from '../services/asaasService';

interface SubscriptionCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPlanId: PlanId;
  billingCycle: BillingCycle;
  onSubscriptionUpdated: (sub: SubscriptionState) => void;
}

export const SubscriptionCheckoutModal: React.FC<SubscriptionCheckoutModalProps> = ({
  isOpen,
  onClose,
  selectedPlanId,
  billingCycle,
  onSubscriptionUpdated,
}) => {
  const { language } = useLanguage();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [cpfCnpj, setCpfCnpj] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CREDIT_CARD');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const currencySymbol = language === 'en' ? '$' : language === 'es' ? '€' : 'R$';
  
  // Plan price mapping
  const prices: Record<PlanId, { monthly: number; annual: number; name: string }> = {
    essencial: { monthly: 97, annual: 79, name: language === 'en' ? 'Essential Plan' : language === 'es' ? 'Plan Esencial' : 'Plano Essencial' },
    profissional: { monthly: 197, annual: 159, name: language === 'en' ? 'Professional Plan' : language === 'es' ? 'Plan Profesional' : 'Plano Profissional' },
    clinica: { monthly: 347, annual: 279, name: language === 'en' ? 'Master / Enterprise Plan' : language === 'es' ? 'Plan Master / Empresa' : 'Plano Master / Clínica' },
  };

  const currentPlanInfo = prices[selectedPlanId] || prices.profissional;
  const planPrice = billingCycle === 'annual' ? currentPlanInfo.annual : currentPlanInfo.monthly;
  const billingIntervalLabel = billingCycle === 'annual' ? (language === 'en' ? '/mo (billed annually)' : language === 'es' ? '/mes (anual)' : '/mês (cobrado anualmente)') : (language === 'en' ? '/month' : language === 'es' ? '/mes' : '/mês');

  // Calculate trial end date (+14 days)
  const now = new Date();
  const trialEndDate = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
  const formattedTrialEnd = trialEndDate.toLocaleDateString(language === 'en' ? 'en-US' : language === 'es' ? 'es-ES' : 'pt-BR');

  const handleStartTrial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !cpfCnpj.trim()) {
      setErrorMsg(language === 'en' ? 'Please fill in name, email and CPF/CNPJ.' : language === 'es' ? 'Por favor complete nombre, email y CPF/CNPJ.' : 'Por favor, preencha nome, e-mail e CPF/CNPJ.');
      return;
    }
    if (!agreedToTerms) {
      setErrorMsg(language === 'en' ? 'You must agree to the Terms of Use & automatic renewal policy.' : language === 'es' ? 'Debe aceptar los Términos de Uso y la renovación automática.' : 'Você deve concordar com os Termos de Uso e a política de renovação automática.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      // 1. Create Customer in Asaas (or mock)
      const customerRes = await createAsaasCustomer({ name, email, cpfCnpj, phone });
      
      // 2. Create Subscription with 14-day trial in Asaas (or mock)
      const nextDueDateISO = trialEndDate.toISOString().split('T')[0];
      const subRes = await createAsaasSubscriptionWithTrial({
        customer: customerRes.id,
        billingType: paymentMethod,
        value: planPrice,
        nextDueDate: nextDueDateISO,
        cycle: billingCycle === 'annual' ? 'YEARLY' : 'MONTHLY',
        description: `Maestro Quântico - ${currentPlanInfo.name} (${billingCycle})`,
      });

      const newSubState: SubscriptionState = {
        planId: selectedPlanId,
        billingCycle,
        status: 'trialing',
        trialStartedAt: now.toISOString(),
        trialEndsAt: trialEndDate.toISOString(),
        currentPeriodEnd: trialEndDate.toISOString(),
        paymentMethod,
        cancelAtPeriodEnd: false,
        asaasCustomerId: customerRes.id,
        asaasSubscriptionId: subRes.subscriptionId,
        subscriberName: name,
        subscriberEmail: email,
        subscriberCpfCnpj: cpfCnpj,
        subscriberPhone: phone,
      };

      onSubscriptionUpdated(newSubState);
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Erro ao processar assinatura com Asaas.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Checkout Assinatura 14 Dias Grátis"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white border border-[#D97706]/40 rounded-2xl shadow-[0_24px_80px_rgba(217,119,6,0.2)] w-full max-w-2xl flex flex-col overflow-hidden max-h-[95vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between gap-4 shrink-0 border-b border-[#D97706]/40">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-[#D97706]/20 border border-[#D97706]/40 text-[#F59E0B]">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-serif text-lg font-bold text-white">
                {language === 'en' ? 'Start 14-Day Free Trial' : language === 'es' ? 'Iniciar Prueba Gratuita de 14 Días' : 'Iniciar Teste Grátis de 14 Dias'}
              </h2>
              <p className="text-xs text-[#F59E0B] font-mono">
                {currentPlanInfo.name} · {currencySymbol} {planPrice} {billingIntervalLabel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#94A3B8] hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleStartTrial} className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#FAF8F5]">
          {/* Transparent Summary Card */}
          <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] space-y-2 text-[#78350F]">
            <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-[#B45309]">
              <CheckCircle2 className="w-4 h-4 text-[#D97706]" />
              {language === 'en' ? 'Transparent Guarantee & Trial Summary' : language === 'es' ? 'Resumen Transparente y Garantía' : 'Resumo Transparente & Garantia de Teste'}
            </div>
            <ul className="space-y-1 text-xs text-[#92400E] list-disc list-inside">
              <li>
                {language === 'en' ? 'Today you pay: ' : language === 'es' ? 'Hoy pagas: ' : 'Hoje você paga: '}
                <strong>R$ 0,00</strong>
              </li>
              <li>
                {language === 'en' ? 'Your 14-day trial ends on ' : language === 'es' ? 'Tu periodo de prueba de 14 días termina el ' : 'Seu período de teste de 14 dias termina em '}
                <strong>{formattedTrialEnd}</strong>.
              </li>
              <li>
                {language === 'en' ? `If not canceled, auto-renews at ${currencySymbol} ${planPrice}${billingIntervalLabel}.` : language === 'es' ? `Si no cancelas, se renueva automáticamente a ${currencySymbol} ${planPrice}${billingIntervalLabel}.` : `Se não cancelar até essa data, sua assinatura será efetivada automaticamente no valor de ${currencySymbol} ${planPrice}${billingIntervalLabel}, renovando até cancelar.`}
              </li>
              <li>
                {language === 'en' ? 'You can cancel anytime in 1 click from your dashboard.' : language === 'es' ? 'Puedes cancelar en cualquier momento con 1 clic.' : 'Você receberá um aviso 2 dias antes e poderá cancelar a qualquer momento sem burocracia.'}
              </li>
            </ul>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          {/* Subscriber Data */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
              {language === 'en' ? 'Subscriber Details (Asaas Secure Gateway)' : language === 'es' ? 'Datos del Suscriptor (Asaas)' : 'Dados do Assinante (Gateway Seguro Asaas)'}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  {language === 'en' ? 'Full Name / Business Name *' : language === 'es' ? 'Nombre Completo / Razón Social *' : 'Nome Completo / Razão Social *'}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Dra. Ana Paula Silva"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#D97706]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  {language === 'en' ? 'Email Address *' : language === 'es' ? 'Correo Electrónico *' : 'E-mail Principal *'}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ana@terapiaquantica.com"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#D97706]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  {language === 'en' ? 'CPF or CNPJ *' : language === 'es' ? 'CPF o CNPJ *' : 'CPF ou CNPJ *'}
                </label>
                <input
                  type="text"
                  required
                  value={cpfCnpj}
                  onChange={(e) => setCpfCnpj(e.target.value)}
                  placeholder="000.000.000-00"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#D97706]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  {language === 'en' ? 'WhatsApp / Phone' : language === 'es' ? 'Teléfono / WhatsApp' : 'WhatsApp / Telefone'}
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(11) 99999-9999"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#D97706]"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
              {language === 'en' ? 'Payment Method for Future Renewal' : language === 'es' ? 'Método de Pago para Renovación' : 'Forma de Pagamento (para após os 14 dias)'}
            </h3>

            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('CREDIT_CARD')}
                className={`p-3 rounded-xl border text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  paymentMethod === 'CREDIT_CARD'
                    ? 'border-[#D97706] bg-[#FFFBEB] text-[#92400E] shadow-sm ring-1 ring-[#D97706]'
                    : 'border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#F8FAFC]'
                }`}
              >
                <CreditCard className="w-5 h-5 text-[#D97706]" />
                <span className="text-xs font-bold">
                  {language === 'en' ? 'Credit Card' : language === 'es' ? 'Tarjeta de Crédito' : 'Cartão de Crédito'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('PIX')}
                className={`p-3 rounded-xl border text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  paymentMethod === 'PIX'
                    ? 'border-[#D97706] bg-[#FFFBEB] text-[#92400E] shadow-sm ring-1 ring-[#D97706]'
                    : 'border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#F8FAFC]'
                }`}
              >
                <QrCode className="w-5 h-5 text-[#16A34A]" />
                <span className="text-xs font-bold">Pix</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('BOLETO')}
                className={`p-3 rounded-xl border text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  paymentMethod === 'BOLETO'
                    ? 'border-[#D97706] bg-[#FFFBEB] text-[#92400E] shadow-sm ring-1 ring-[#D97706]'
                    : 'border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#F8FAFC]'
                }`}
              >
                <FileText className="w-5 h-5 text-[#2563EB]" />
                <span className="text-xs font-bold">Boleto</span>
              </button>
            </div>
          </div>

          {/* Terms Agreement Checkbox */}
          <div className="flex items-start gap-2.5 pt-2">
            <input
              type="checkbox"
              id="termsAgreed"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="mt-0.5 rounded border-[#CBD5E1] text-[#D97706] focus:ring-[#D97706]"
            />
            <label htmlFor="termsAgreed" className="text-xs text-[#334155] select-none cursor-pointer">
              {language === 'en' ? (
                <>I have read and agree to the <strong>Terms of Use</strong> and understand that my subscription will automatically renew after the 14-day free trial unless canceled before.</>
              ) : language === 'es' ? (
                <>He leído y acepto los <strong>Términos de Uso</strong> y entiendo que la suscripción se renovará automáticamente tras la prueba de 14 días si no se cancela.</>
              ) : (
                <>Li e concordo com os <strong>Termos de Uso</strong> e estou ciente da renovação automática após os 14 dias de teste caso não haja cancelamento prévio.</>
              )}
            </label>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-sm rounded-xl shadow-lg transition-all cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <span>{language === 'en' ? 'Processing with Asaas...' : language === 'es' ? 'Procesando con Asaas...' : 'Processando via Asaas Gateway...'}</span>
            ) : (
              <>
                <ShieldCheck className="w-5 h-5" />
                <span>{language === 'en' ? 'Start 14-Day Free Trial (R$ 0,00 Today)' : language === 'es' ? 'Iniciar Prueba Gratuita de 14 Días (R$ 0,00 Hoy)' : 'Iniciar Teste Grátis de 14 Dias (R$ 0,00 Hoje)'}</span>
              </>
            )}
          </button>
          
          <div className="flex items-center justify-center gap-2 text-[11px] text-[#64748B]">
            <Lock className="w-3.5 h-3.5 text-[#16A34A]" />
            <span>{language === 'en' ? 'Secured by Asaas Billing Gateway & SSL 256-bit encryption' : language === 'es' ? 'Protegido por Pasarela Asaas con encriptación SSL' : 'Ambiente Seguro Asaas · Criptografia SSL 256-bit'}</span>
          </div>
        </form>
      </div>
    </div>
  );
};
