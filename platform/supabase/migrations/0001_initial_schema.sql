-- Baywave Core: initial relational foundation
-- Apply only to a fresh Supabase project after reviewing the schema.
-- All monetary values are integer cents (ZAR); never use float for money.

create extension if not exists pgcrypto;

create type public.staff_role as enum ('owner', 'finance', 'support', 'read_only');
create type public.customer_status as enum ('prospect', 'active', 'suspended', 'cancelled');
create type public.subscription_status as enum ('pending', 'active', 'paused', 'cancelled');
create type public.invoice_status as enum ('draft', 'issued', 'part_paid', 'paid', 'overdue', 'void');
create type public.payment_status as enum ('submitted', 'under_review', 'verified', 'rejected', 'allocated');
create type public.journal_status as enum ('draft', 'posted', 'reversed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete restrict,
  display_name text not null,
  role public.staff_role not null default 'read_only',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  account_number text not null unique,
  legal_name text not null,
  trading_name text,
  email text,
  phone text,
  id_or_company_number text,
  status public.customer_status not null default 'prospect',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.service_addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete restrict,
  label text,
  address_line_1 text not null,
  address_line_2 text,
  suburb text,
  city text not null,
  province text,
  postal_code text,
  country_code char(2) not null default 'ZA',
  created_at timestamptz not null default now()
);

create table public.fibre_providers (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  support_reference text,
  integration_status text not null default 'manual',
  created_at timestamptz not null default now()
);

create table public.packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  download_mbps integer check (download_mbps is null or download_mbps > 0),
  upload_mbps integer check (upload_mbps is null or upload_mbps > 0),
  monthly_price_cents bigint not null check (monthly_price_cents >= 0),
  installation_fee_cents bigint not null default 0 check (installation_fee_cents >= 0),
  vat_treatment text not null default 'to_be_configured',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete restrict,
  service_address_id uuid not null references public.service_addresses(id) on delete restrict,
  provider_id uuid references public.fibre_providers(id) on delete restrict,
  package_id uuid not null references public.packages(id) on delete restrict,
  provider_service_reference text,
  status public.subscription_status not null default 'pending',
  start_date date,
  next_billing_date date,
  end_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_number text not null unique,
  customer_id uuid not null references public.customers(id) on delete restrict,
  subscription_id uuid references public.subscriptions(id) on delete restrict,
  issue_date date not null,
  due_date date not null,
  currency char(3) not null default 'ZAR' check (currency = 'ZAR'),
  subtotal_cents bigint not null default 0 check (subtotal_cents >= 0),
  vat_cents bigint not null default 0 check (vat_cents >= 0),
  total_cents bigint not null default 0 check (total_cents >= 0),
  status public.invoice_status not null default 'draft',
  issued_at timestamptz,
  created_at timestamptz not null default now(),
  check (due_date >= issue_date)
);

create table public.invoice_lines (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete restrict,
  description text not null,
  quantity numeric(12,3) not null default 1 check (quantity > 0),
  unit_price_cents bigint not null check (unit_price_cents >= 0),
  line_total_cents bigint not null check (line_total_cents >= 0),
  vat_rate_basis_points integer not null default 0 check (vat_rate_basis_points between 0 and 10000)
);

create table public.payment_claims (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete restrict,
  invoice_id uuid not null references public.invoices(id) on delete restrict,
  amount_cents bigint not null check (amount_cents > 0),
  payment_reference text not null,
  claimed_payment_date date,
  proof_storage_path text,
  status public.payment_status not null default 'submitted',
  reviewed_by uuid references public.profiles(id) on delete restrict,
  reviewed_at timestamptz,
  review_note text,
  created_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete restrict,
  amount_cents bigint not null check (amount_cents > 0),
  currency char(3) not null default 'ZAR' check (currency = 'ZAR'),
  received_date date not null,
  bank_reference text not null,
  verified_by uuid not null references public.profiles(id) on delete restrict,
  verified_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.payment_allocations (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id) on delete restrict,
  invoice_id uuid not null references public.invoices(id) on delete restrict,
  amount_cents bigint not null check (amount_cents > 0),
  created_at timestamptz not null default now(),
  unique (payment_id, invoice_id)
);

create table public.accounts (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  account_type text not null check (account_type in ('asset','liability','equity','income','expense')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  journal_number text not null unique,
  entry_date date not null,
  description text not null,
  status public.journal_status not null default 'draft',
  source_type text,
  source_id uuid,
  created_by uuid references public.profiles(id) on delete restrict,
  posted_at timestamptz,
  reversed_entry_id uuid references public.journal_entries(id) on delete restrict,
  created_at timestamptz not null default now()
);

create table public.journal_lines (
  id uuid primary key default gen_random_uuid(),
  journal_entry_id uuid not null references public.journal_entries(id) on delete restrict,
  account_id uuid not null references public.accounts(id) on delete restrict,
  description text,
  debit_cents bigint not null default 0 check (debit_cents >= 0),
  credit_cents bigint not null default 0 check (credit_cents >= 0),
  check ((debit_cents = 0) <> (credit_cents = 0))
);

create table public.audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete restrict,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index customers_status_idx on public.customers(status);
create index subscriptions_customer_idx on public.subscriptions(customer_id);
create index subscriptions_billing_idx on public.subscriptions(next_billing_date) where status = 'active';
create index invoices_customer_status_idx on public.invoices(customer_id, status);
create index invoices_due_date_idx on public.invoices(due_date) where status in ('issued','part_paid','overdue');
create index payment_claims_status_idx on public.payment_claims(status, created_at);
create index payments_customer_date_idx on public.payments(customer_id, received_date);
create index journal_lines_entry_idx on public.journal_lines(journal_entry_id);
create index audit_events_entity_idx on public.audit_events(entity_type, entity_id, created_at desc);

-- Default deny: RLS is enabled before any client access is granted.
-- Add narrowly scoped policies and audited server-side RPCs in a subsequent migration.
do $$
declare t text;
begin
  foreach t in array array[
    'profiles','customers','service_addresses','fibre_providers','packages',
    'subscriptions','invoices','invoice_lines','payment_claims','payments',
    'payment_allocations','accounts','journal_entries','journal_lines','audit_events'
  ] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

comment on table public.payment_claims is 'Customer-submitted EFT claims. Submission is not proof of cleared funds and must never auto-mark an invoice paid.';
comment on table public.journal_entries is 'Posted entries must be immutable; corrections should use reversing entries.';
comment on table public.audit_events is 'Append-only audit trail; access is intentionally closed until server-side policies are added.';
