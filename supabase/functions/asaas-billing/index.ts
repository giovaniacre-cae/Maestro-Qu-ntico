// Follow this setup guide to integrate the Deno Edge Function with Supabase and Asaas Billing
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const ASAAS_API_KEY = Deno.env.get("ASAAS_API_KEY") || "";
const ASAAS_BASE_URL = Deno.env.get("ASAAS_BASE_URL") || "https://sandbox.asaas.com/api/v3";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // 1. Authenticate user via Supabase Auth JWT
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing Authorization header" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    
    const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(token);
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Invalid or expired token" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const { action, planId, billingCycle, customerData, subscriptionPayload } = body;

    if (!ASAAS_API_KEY) {
      return new Response(JSON.stringify({ error: "ASAAS_API_KEY is not configured on server environment." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "create_subscription") {
      // 2. Create Customer in Asaas if needed or use existing
      let customerId = customerData?.customerId;
      if (!customerId) {
        const custRes = await fetch(`${ASAAS_BASE_URL}/customers`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "access_token": ASAAS_API_KEY,
          },
          body: JSON.stringify({
            name: customerData.name,
            email: customerData.email,
            cpfCnpj: customerData.cpfCnpj,
            phone: customerData.phone,
          }),
        });
        const custJson = await custRes.json();
        if (!custRes.ok) {
          throw new Error(custJson.errors?.[0]?.description || "Failed to create Asaas customer");
        }
        customerId = custJson.id;
      }

      // 3. Create Subscription in Asaas
      const subRes = await fetch(`${ASAAS_BASE_URL}/subscriptions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "access_token": ASAAS_API_KEY,
        },
        body: JSON.stringify({
          customer: customerId,
          billingType: subscriptionPayload.billingType,
          value: subscriptionPayload.value,
          nextDueDate: subscriptionPayload.nextDueDate,
          cycle: subscriptionPayload.cycle,
          description: subscriptionPayload.description,
        }),
      });
      const subJson = await subRes.json();
      if (!subRes.ok) {
        throw new Error(subJson.errors?.[0]?.description || "Failed to create Asaas subscription");
      }

      const asaasSubId = subJson.id;

      // 4. Upsert subscription in Supabase database
      const { error: dbError } = await supabaseAdmin
        .from("subscriptions")
        .upsert({
          user_id: user.id,
          plan_id: planId || 'profissional',
          billing_cycle: billingCycle || 'annual',
          status: 'trialing',
          payment_provider: 'asaas',
          asaas_customer_id: customerId,
          asaas_subscription_id: asaasSubId,
          payment_method: subscriptionPayload.billingType,
          trial_started_at: new Date().toISOString(),
          trial_ends_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date().toISOString(),
        }, { onConflict: 'user_id' });

      if (dbError) {
        throw new Error(dbError.message);
      }

      return new Response(
        JSON.stringify({ success: true, customerId, subscriptionId: asaasSubId }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    } else if (action === "cancel_subscription") {
      const { subscriptionId } = body;
      if (!subscriptionId) {
        throw new Error("Missing subscriptionId for cancellation");
      }

      const cancelRes = await fetch(`${ASAAS_BASE_URL}/subscriptions/${subscriptionId}`, {
        method: "DELETE",
        headers: {
          "access_token": ASAAS_API_KEY,
        },
      });
      if (!cancelRes.ok) {
        const errJson = await cancelRes.json();
        throw new Error(errJson.errors?.[0]?.description || "Failed to cancel Asaas subscription");
      }

      // Update Supabase subscription status
      await supabaseAdmin
        .from("subscriptions")
        .update({
          status: 'canceled',
          cancel_at_period_end: true,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);

      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(JSON.stringify({ error: "Invalid action" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error("[Asaas Billing Edge Function Error]:", err);
    return new Response(JSON.stringify({ error: err.message || "Internal Server Error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
