import { AsaasCustomerPayload, AsaasSubscriptionPayload, SubscriptionState } from '../types/subscription';

/**
   * Asaas Integration Service Layer (Frontend SDK / API client)
   * 
   * In production, these methods call secure backend endpoints (e.g., Express server.ts or Next.js API routes)
   * which hold the ASAAS_API_KEY secret in environment variables and communicate with Asaas Sandbox/Production API.
   */

const ASAAS_API_BASE = '/api/asaas'; // TODO: Point to your backend proxy route

export async function createAsaasCustomer(payload: AsaasCustomerPayload): Promise<{ id: string; success: boolean }> {
  // TODO: conectar endpoint backend Asaas: POST ${ASAAS_API_BASE}/customers
  // const res = await fetch(`${ASAAS_API_BASE}/customers`, { method: 'POST', body: JSON.stringify(payload) });
  
  // Mock simulation for development & sandbox
  console.log('[Asaas Mock] Creating customer:', payload);
  await new Promise((r) => setTimeout(r, 600));
  const mockId = `cus_asaas_${Math.random().toString(36).substring(2, 10)}`;
  return { id: mockId, success: true };
}

export async function createAsaasSubscriptionWithTrial(
  payload: AsaasSubscriptionPayload
): Promise<{ subscriptionId: string; status: string; success: boolean }> {
  // TODO: conectar endpoint backend Asaas: POST ${ASAAS_API_BASE}/subscriptions
  // const res = await fetch(`${ASAAS_API_BASE}/subscriptions`, { method: 'POST', body: JSON.stringify(payload) });

  // Mock simulation for 14-day trial subscription in Asaas
  console.log('[Asaas Mock] Creating subscription with 14-day trial:', payload);
  await new Promise((r) => setTimeout(r, 800));
  const mockSubId = `sub_asaas_${Math.random().toString(36).substring(2, 10)}`;
  return { subscriptionId: mockSubId, status: 'PENDING', success: true };
}

export async function cancelAsaasSubscription(subscriptionId: string): Promise<{ success: boolean }> {
  // TODO: conectar endpoint backend Asaas: DELETE ${ASAAS_API_BASE}/subscriptions/${subscriptionId}
  // const res = await fetch(`${ASAAS_API_BASE}/subscriptions/${subscriptionId}`, { method: 'DELETE' });

  console.log('[Asaas Mock] Canceling subscription:', subscriptionId);
  await new Promise((r) => setTimeout(r, 500));
  return { success: true };
}

export async function getSubscriptionStatus(userId: string): Promise<Partial<SubscriptionState> | null> {
  // TODO: conectar endpoint backend Asaas: GET ${ASAAS_API_BASE}/subscriptions/status/${userId}
  console.log('[Asaas Mock] Fetching subscription status for user:', userId);
  return null;
}
