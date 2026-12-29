-- ====================================================================
-- MAESTRO QUÂNTICO — Supabase PostgreSQL Schema & RLS Security Policies
-- ====================================================================

-- 1. Enable UUID Extension
create extension if not exists "uuid-ossp";

-- 2. PATIENTS TABLE (Human, Pet, and Corporate records)
create table if not exists public.patients (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  interagent_type text not null default 'humano', -- 'humano' | 'pet' | 'empresa'
  full_name text not null,
  birth_date text,
  phone text,
  pet_species text,
  pet_breed text,
  pet_age text,
  pet_environment text,
  tutor_name text,
  company_name text,
  company_cnpj text,
  therapeutic_focus text,
  emotional_history text,
  physical_symptoms text,
  medical_treatments text,
  clinical_notes text,
  patient_photo text,
  lgpd_consent boolean default false,
  lgpd_consent_date timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. ASSESSMENTS TABLE (Initial, Progress, and Post-treatment evaluations)
create table if not exists public.assessments (
  id uuid primary key default uuid_generate_v4(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  assessment_type text not null default 'initial', -- 'initial' | 'progress' | 'post_treatment'
  bovis numeric,
  hawkins text,
  auric_protection numeric,
  subtle_bodies_balanced_confirmed boolean default false,
  chakras_balanced_confirmed boolean default false,
  clinical_notes text,
  summary_snapshot text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. SUBSCRIPTIONS TABLE (Asaas gateway integration, 14-day trial & billing)
create table if not exists public.subscriptions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  plan_id text not null default 'profissional', -- 'essencial' | 'profissional' | 'clinica'
  billing_cycle text not null default 'annual', -- 'monthly' | 'annual'
  status text not null default 'trialing', -- 'none' | 'trialing' | 'active' | 'past_due' | 'canceled'
  trial_started_at timestamp with time zone,
  trial_ends_at timestamp with time zone,
  current_period_end timestamp with time zone,
  payment_method text, -- 'CREDIT_CARD' | 'PIX' | 'BOLETO'
  payment_provider text default 'asaas', -- 'asaas' | 'google_play' | 'manual'
  cancel_at_period_end boolean default false,
  asaas_customer_id text,
  asaas_subscription_id text,
  subscriber_name text,
  subscriber_email text,
  subscriber_cpf_cnpj text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================================

alter table public.patients enable row level security;
alter table public.assessments enable row level security;
alter table public.subscriptions enable row level security;

-- Patients RLS Policies
create policy "Therapists can view their own patients"
  on public.patients for select
  using (auth.uid() = user_id);

create policy "Therapists can insert their own patients"
  on public.patients for insert
  with check (auth.uid() = user_id);

create policy "Therapists can update their own patients"
  on public.patients for update
  using (auth.uid() = user_id);

create policy "Therapists can delete their own patients"
  on public.patients for delete
  using (auth.uid() = user_id);

-- Assessments RLS Policies
create policy "Therapists can view their own assessments"
  on public.assessments for select
  using (auth.uid() = user_id);

create policy "Therapists can insert their own assessments"
  on public.assessments for insert
  with check (auth.uid() = user_id);

create policy "Therapists can update their own assessments"
  on public.assessments for update
  using (auth.uid() = user_id);

create policy "Therapists can delete their own assessments"
  on public.assessments for delete
  using (auth.uid() = user_id);

-- Subscriptions RLS Policies
create policy "Therapists can view their own subscription"
  on public.subscriptions for select
  using (auth.uid() = user_id);

create policy "Therapists can insert their own subscription"
  on public.subscriptions for insert
  with check (auth.uid() = user_id);

create policy "Therapists can update their own subscription"
  on public.subscriptions for update
  using (auth.uid() = user_id);
