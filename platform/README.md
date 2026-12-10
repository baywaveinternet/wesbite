# Baywave Platform

A planned business platform for Baywave Internet, a South African fibre reseller.

## Product scope

This repository currently hosts the Baywave public website. The Baywave management platform is being developed in an isolated `/platform` directory and on the `feature/baywave-platform-foundation` branch. Nothing in this work changes the live website.

### Products
- **Baywave Master Web** — internal administration, customer management, subscriptions, billing, payments and accounting.
- **Baywave Master Android** — mobile companion for authorised staff and administrators.
- **Baywave Customer Android** — customer self-service for invoices, proof of payment, receipts and support.
- **Baywave Core** — shared API and PostgreSQL database.

## Confirmed operating assumptions
- Business: Baywave Internet
- Market/currency: South Africa / ZAR
- Service model: fibre reseller
- Initial scale: fewer than 100 customers
- Billing cadence: monthly
- Current payment workflow: manual EFT
- Current network management: none selected or integrated
- Brand: existing Baywave identity (deep navy `#083252`, turquoise `#20C7C6`)

## Technical direction

Start with a modular monolith and a single PostgreSQL database. Keep the web and mobile clients separate from the domain rules.

- Web admin: Next.js + TypeScript
- Android clients: React Native + TypeScript (shared mobile foundation; distinct Master and Customer app experiences)
- Backend/API: Supabase (PostgreSQL, Auth, Storage, Edge Functions) with database migrations in source control
- Validation: server-side validation for all financial and account-changing operations
- Notifications: Firebase Cloud Messaging when notification delivery is introduced
- Source control: GitHub; feature branches and pull requests; no direct production deployment from this foundation branch

This is a proposed architecture, not a deployed service. Supabase project credentials, domain configuration, payment provider details and production secrets must be supplied/configured securely before live integration.

## Initial domain model

Core entities:
- `profiles` — authenticated identity and role
- `customers` — customer account and contact details
- `service_addresses` — physical service locations
- `providers` — wholesale fibre network providers
- `packages` — retail packages and pricing
- `subscriptions` — customer service, start/end dates and status
- `invoices` / `invoice_lines` — monthly billing documents
- `payments` — received EFTs, references and verification state
- `payment_allocations` — allocation of verified receipts to invoices
- `accounts` / `journal_entries` / `journal_lines` — double-entry ledger
- `expenses` / `suppliers` — operating costs
- `support_tickets` — customer service requests
- `audit_events` — append-only record of sensitive actions

## Accounting and payment controls

- Store money as integer cents (ZAR), never floating-point values.
- Use immutable posted journal entries; corrections use reversing entries.
- Draft invoices may be edited; issued invoices are not silently overwritten.
- Customer proof-of-payment uploads create a **pending** payment claim only.
- Only an authorised staff member can verify a payment and allocate it.
- A verified payment creates the corresponding ledger posting and receipt.
- Every privileged change records actor, timestamp, action and affected record.
- Invoice numbering must be unique and sequential within the configured business series.
- VAT treatment and tax reports must be configured and reviewed by Baywave's accountant before production use.

## Delivery phases

1. Foundation: repository structure, design system, role model, database schema and migrations.
2. Master MVP: customers, addresses, providers, packages, subscriptions and dashboard.
3. Billing MVP: recurring monthly invoices, EFT claims, verification, allocations and receipts.
4. Accounting: chart of accounts, double-entry posting, expenses, reconciliation and reports.
5. Customer portal/app: account overview, invoices, proof of payment and support.
6. Master Android app: secure mobile workflows for staff.
7. Integrations: payment gateway and fibre/network provider APIs only after provider contracts and API access are confirmed.

## Security / compliance gates before real customer data

- Configure Supabase Row Level Security for every exposed table.
- Enforce least-privilege roles (owner, finance, support, read-only).
- Keep service-role keys and other secrets out of client applications and Git.
- Use private storage buckets for proof-of-payment documents.
- Add retention, backup/restore and incident-response procedures.
- Review POPIA obligations, privacy notices and operator agreements.
- Have accounting/VAT configuration reviewed by a qualified South African accountant.

## Current build status

The first branch contains a visual admin-shell prototype and this specification only. It is not yet connected to a database, does not process real payments, and must not be used as a live accounting ledger.
