export type PlanId = 'essencial' | 'profissional' | 'clinica';
export type BillingCycle = 'monthly' | 'annual';
export type SubscriptionStatus = 'none' | 'trialing' | 'active' | 'past_due' | 'canceled';
export type PaymentMethod = 'CREDIT_CARD' | 'PIX' | 'BOLETO';
export type PaymentProvider = 'asaas' | 'google_play' | 'manual';

export interface SubscriptionState {
  planId: PlanId;
  billingCycle: BillingCycle;
  status: SubscriptionStatus;
  trialStartedAt: string | null; // ISO
  trialEndsAt: string | null; // ISO - 14 days after trialStartedAt
  currentPeriodEnd: string | null; // ISO
  paymentMethod: PaymentMethod | null;
  cancelAtPeriodEnd: boolean;
  asaasCustomerId: string | null;
  asaasSubscriptionId: string | null;
  provider?: PaymentProvider;
  subscriberName?: string;
  subscriberEmail?: string;
  subscriberCpfCnpj?: string;
  subscriberPhone?: string;
}

export interface AsaasCustomerPayload {
  name: string;
  email: string;
  cpfCnpj: string;
  phone?: string;
}

export interface AsaasSubscriptionPayload {
  customer: string; // asaasCustomerId
  billingType: PaymentMethod;
  value: number;
  nextDueDate: string; // YYYY-MM-DD (today + 14 days for trial)
  cycle: 'MONTHLY' | 'YEARLY';
  description: string;
}
