# QUEEN STORE

Used-smartphone e-commerce store for Tunisia. The application uses React, TypeScript, TanStack Start and Supabase directly.

## Stack

- Frontend: React + TypeScript + TanStack Start + Tailwind CSS
- Backend: Supabase (Auth, Postgres, Row Level Security, Storage, RPC)
- Languages: French and Arabic (RTL)
- Currency: Tunisian dinar (TND)
- Payments: cash on delivery (COD)

## Requirements

- Bun (recommended) or Node.js with npm
- A Supabase project

## Configure Supabase

1. Copy `.env.example` to `.env`.
2. Set the public Supabase URL and publishable/anon key in both `VITE_*` and server variables.
3. Keep `SUPABASE_SERVICE_ROLE_KEY` server-side only. Never prefix it with `VITE_`, commit it, or expose it in browser code.
4. The configured Supabase project URL is `https://tulgtlcsbihngjoaolvq.supabase.co`. Add the matching publishable key from the Supabase project API settings.

## Development

```bash
bun install
bun run dev
```

Or with npm:

```bash
npm install
npm run dev
```

## Verification

```bash
bun run lint
bun run test
bun run build
```

## Security notes

- Database access must be protected by Supabase Row Level Security (RLS).
- Admin authorization is enforced by database roles and policies; hiding admin pages in the UI is not a security boundary.
- Service-role credentials are server-only.
- Do not add real customer data or production secrets to test fixtures.
- Review database migrations and run security checks before deploying schema changes.

## Deployment

Deploy the TanStack Start application to a compatible server/runtime and configure the environment variables there. Supabase is the backend; GitHub is the source repository. No Lovable runtime or editor connection is required.
