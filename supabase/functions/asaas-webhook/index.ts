// Follow this setup guide to integrate the Deno Edge Function with Supabase and Asaas Webhooks
// https://deno.land/std

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const ASAAS_WEBHOOK_TOKEN = Deno.env.get("ASAAS_WEBHOOK_TOKEN") || "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

serve(async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  // 1. Validate Asaas Access Token Header
  const asaasTokenHeader = req.headers.get("asaas-access-token") || req.headers.get("authorization");
  if (!ASAAS_WEBHOOK_TOKEN || asaasTokenHeader !== ASAAS_WEBHOOK_TOKEN) {
    console.error("[Asaas Webhook] Unauthorized access attempt: Invalid token.");
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const payload = await req.json();
    const event = payload.event;
    const payment = payload.payment || {};
    const subscriptionId = payment.subscription || payload.subscription?.id;

    if (!subscriptionId) {
      return new Response(JSON.stringify({ received: true, note: "No subscription id found in event" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    console.log(`[Asaas Webhook] Processing event: ${event} for subscription: ${subscriptionId}`);

    let newStatus = '';
    if (event === 'PAYMENT_CONFIRMED' || event === 'PAYMENT_RECEIVED') {
      newStatus = 'active';
    } else if (event === 'PAYMENT_OVERDUE') {
      newStatus = 'past_due';
    } else if (event === 'SUBSCRIPTION_DELETED') {
      newStatus = 'canceled';
    }

    if (newStatus) {
      const { error } = await supabase
        .from('subscriptions')
        .update({
          status: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('asaas_subscription_id', subscriptionId);

      if (error) {
        console.error('[Asaas Webhook] Supabase update error:', error);
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
      }
    }

    return new Response(JSON.stringify({ received: true, eventProcessed: event }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error('[Asaas Webhook] Exception:', err);
    return new Response(JSON.stringify({ error: err.message || 'Internal server error' }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
