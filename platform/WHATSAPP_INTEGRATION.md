# Baywave WhatsApp Business integration

## Decision

WhatsApp is a first-class communication channel in Baywave Core. Use the official Meta WhatsApp Business Platform Cloud API (or an approved BSP if Baywave later chooses one). Do not automate the consumer WhatsApp app or WhatsApp Web.

This specification is part of the Baywave platform foundation. It does not mean a WhatsApp Business account, phone number, API credentials, templates or live messaging have been configured.

## Customer and staff capabilities

### Outbound notifications
- Monthly invoice issued and due-date reminders.
- Payment claim received (clearly state that the EFT is not yet verified).
- Payment verified and receipt available.
- Payment claim rejected with a short reason and next steps.
- Installation / activation appointment updates.
- Planned maintenance and service outage notices.
- Support ticket created and support status updates.
- Subscription or package changes.

### Two-way support
- Receive inbound WhatsApp messages through a verified webhook.
- Match a conversation to a customer using the WhatsApp sender number, with an explicit confirmation step if the number is ambiguous or shared.
- Create or update a support ticket and show the conversation in Master.
- Allow authorised staff to reply from the Master dashboard.
- Provide a human handover path; do not imply that a bot has resolved a network fault.
- Keep the Customer app as the secure place for account details, invoices and proof-of-payment uploads.

## Architecture

1. Master and billing workflows create a notification event in the Baywave backend.
2. A server-side message queue stores the intended recipient, approved template, variables, consent evidence, related customer/invoice/ticket ID and idempotency key.
3. A server-side worker calls the official WhatsApp Cloud API. API tokens are held only in server-side secrets.
4. A signed Meta webhook receives message delivery/read/failure statuses and inbound messages.
5. Webhook events are signature-verified, deduplicated and recorded. Delivery failures are visible to staff and can be retried safely.
6. Master displays the conversation timeline, message status, template name and staff actions.

Suggested tables to add in a later migration:
- customer_channel_preferences — WhatsApp number, opt-in state, source, timestamp, purpose and opt-out timestamp.
- whatsapp_templates — Meta template name, language, category, approval state and variable mapping.
- message_outbox — queued outbound messages, idempotency key, attempts and next retry time.
- whatsapp_messages — provider message ID, direction, customer/conversation, status, timestamps and safe metadata.
- whatsapp_webhook_events — deduplicated provider events and processing outcome.
- support_conversations — customer-linked support conversation and assigned staff member.

## Consent, policy and privacy requirements

- Obtain and store a clear customer opt-in for WhatsApp notifications; record when, how and for what purposes it was obtained.
- Honour opt-outs promptly and provide an easy way to stop non-essential messages.
- Use approved WhatsApp message templates for business-initiated messages outside the customer-service window. Free-form replies are subject to the platform's customer-service-window rules.
- Keep templates, categories and use cases aligned with current Meta policy and template approval.
- Do not send passwords, full banking details, identity numbers or sensitive account information in WhatsApp messages.
- Use authenticated Baywave Customer links for invoices, receipts and account-specific details. Links must be HTTPS and access-controlled; do not expose public predictable document URLs.
- Apply least-privilege access, audit staff replies and protect webhook secrets.
- Review POPIA, consent language, privacy notices, retention and cross-border processing with Baywave's responsible privacy/legal adviser.

## Initial message templates to submit for approval

1. invoice_available — invoice number, amount, due date, secure account link.
2. payment_claim_received — confirms proof was received and is awaiting verification; does not say payment was received/cleared.
3. payment_verified — confirms verified amount and secure receipt link.
4. payment_claim_needs_attention — asks customer to contact support; avoid exposing detailed financial data.
5. service_update — service appointment, planned maintenance or outage update.
6. support_ticket_update — ticket reference and secure support link.

Exact template wording, language and Meta category must be checked and submitted for approval in Baywave's Meta Business account before sending.

## Delivery phases

- Foundation: customer WhatsApp number and opt-in fields; message preferences and audit requirements.
- Outbound MVP: invoice and payment-status templates, queue, API worker, delivery callbacks and Master message log.
- Inbound MVP: webhook, customer matching, support inbox, staff assignment and handover.
- Operations: retries, failure alerts, opt-out handling, template status monitoring and delivery reports.

## Setup prerequisites

Baywave must provide/configure:
- Meta Business Portfolio with WhatsApp Business Account.
- A Baywave-owned phone number eligible for WhatsApp Business Platform registration.
- Meta app, WhatsApp product, phone-number ID and permanent/system-user access token.
- Webhook callback URL and verification token configured securely.
- Approved message templates and customer opt-in wording.

Never commit access tokens, app secrets, webhook verification tokens or customer phone lists to GitHub. Use deployment secret management.

## Current implementation status

Specification only. No Meta account, phone number, credentials, webhook, approved templates or live messaging have been connected. The integration is not active until those prerequisites are completed and end-to-end tests pass.
