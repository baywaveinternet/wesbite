# Baywave Master Android

React Native + Expo companion app for Baywave staff and administrators.

## Local development

```bash
cd platform/mobile
npm install
npx expo start
```

Use the Expo Go app during the UI prototype stage, or an Android emulator/device with the Expo development build when native integrations are introduced.

## Current MVP

- Baywave Master identity and navy/turquoise design tokens.
- Mobile overview with customer, revenue, invoice and EFT-review summary states.
- Navigation shell for Overview, Customers, Billing, Support and Profile.
- Empty states and clear preview indicators; no fabricated customer or financial records.

## Not connected yet

This is a UI foundation only. Authentication, Supabase API access, customer records, invoice generation, payment verification, WhatsApp messaging, push notifications and production secrets are not configured. Do not enter real customer or payment data.

## Next implementation steps

1. Confirm Expo toolchain and produce an Android development build.
2. Add Supabase Auth with staff roles and session handling.
3. Add server-scoped customer and subscription queries.
4. Add invoice and EFT-claim review workflows with audited server-side actions.
5. Connect approved WhatsApp Cloud API templates and webhooks.
6. Add Firebase push notifications and production release configuration.

The package versions are an initial reproducible baseline and should be aligned with the current Expo SDK compatibility matrix before producing a store release.
