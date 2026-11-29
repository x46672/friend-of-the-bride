# Backend setup
1. Create a Supabase project and run supabase/migrations/001_marketplace.sql in its SQL editor on a fresh database.
2. Enable email authentication and email confirmation. Configure OAuth providers individually and allow the exact production callback URL.
3. Supply the project URL and public publishable key to backend-client.js. Never commit service-role keys or Stripe secrets.
4. Wire existing UI to the adapter, replacing local demo records in production. Create a profile after signup and email confirmation.
5. Test with two distinct users, including unauthorized access and concurrent seat approvals.
6. Add private photo storage policies, limited guest profile access for hosts, account deletion workflow and administrator authorization.
7. Implement server-only Stripe Identity webhooks, payment events and an immutable financial ledger before enabling transactions.

The migration deliberately blocks publishing without server-controlled host verification. Each invitation represents one individual seat. Acceptance reserves a seat; expiration and release of unpaid reservations are not implemented yet. Payments and payouts cannot be changed by browser clients. No live provider is connected. SQL has not been executed against a database. The existing website remains in demo mode.
