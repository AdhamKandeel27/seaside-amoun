# Seaside 🌊

QR-code-based ordering system for Seaside Beach Café. Customers scan umbrella QR codes, browse the menu, and place orders. Workers track live orders on a shared portal. Owners manage the menu, umbrellas, and revenue from a dashboard.

---

## Tech Stack

- **Next.js 14** (App Router) + TypeScript
- **Tailwind CSS** v3
- **Supabase** (Auth, Postgres, Realtime)
- **next-intl** — English + Arabic (RTL)
- **pnpm** package manager

---

## Setup

### 1. Create a Supabase project

1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard) and sign in.
2. Click **New project**.
3. Give it a name (e.g. `seaside`), set a database password, choose a region, and click **Create new project**.
4. Wait ~2 minutes for provisioning.

### 2. Copy environment variables

1. In your Supabase project, go to **Settings → API** (left sidebar).
2. Copy these values into a new `.env.local` file (use `.env.local.example` as a template):

| Variable | Where to find it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | **Project URL** section |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Project API keys → anon public** |
| `SUPABASE_SERVICE_ROLE_KEY` | **Project API keys → service_role** (keep secret!) |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` in development |

### 3. Install dependencies

```bash
pnpm install
```

### 4. Apply the database migration

First, link the Supabase CLI to your project:

```bash
pnpm supabase login
pnpm supabase link --project-ref <your-project-ref>
```

> Your project ref is in the URL: `https://supabase.com/dashboard/project/<project-ref>`

Then push the migration:

```bash
pnpm supabase db push
```

This creates all tables, RLS policies, triggers, and seeds the menu items + default worker PIN (`1234`).

### 5. Enable Realtime on the orders table

1. In Supabase dashboard, go to **Database → Replication** (left sidebar).
2. Under **Tables**, find the `orders` table and toggle it **on**.

### 6. Create owner accounts

1. Go to **Authentication → Users** (left sidebar).
2. Click **Add user → Create new user**.
3. Enter the owner's email and a temporary password.
4. Click **Create user**.
5. The `profiles` row is auto-created with `must_change_password = true`.
6. The next time the owner logs in at `/login`, they will be forced to set a new password.

### 7. Start the development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## URLs

| Surface | URL |
|---|---|
| Customer menu | `/menu/[umbrellaId]` (via QR code) |
| Order status | `/order-status/[orderId]` |
| Worker portal | `/worker` |
| Owner login | `/login` |
| Owner dashboard | `/owner/orders` |

---

## Worker PIN

The default worker PIN is **1234**. Change it immediately:

1. Log in as owner → go to **Settings**.
2. Enter a new 4-digit PIN and click **Save PIN**.

Workers access the portal at `/[locale]/worker` and enter the PIN on a fullscreen numpad. Sessions expire after 30 minutes of inactivity.

---

## Adding Umbrellas & Printing QR Codes

1. Log in as owner → go to **Umbrellas**.
2. Enter an umbrella number (e.g. `7`) and click **Add umbrella**.
3. Click **Print QR** on the new row to open a print-ready page.
4. Use your browser's **Print** dialog (`Ctrl+P` / `Cmd+P`) to print.
5. Stick the printed QR code on the umbrella.
6. Use **Print all QR codes** to print all active umbrellas at once (2-per-page grid).

---

## Forced Password Reset

To force an owner to change their password on next login:

1. In Supabase dashboard → **Table Editor → profiles**.
2. Find the owner's row by their User ID (find it in **Authentication → Users**).
3. Set `must_change_password = true`.
4. The owner will be redirected to the change-password screen on next login.

---

## Verify RLS Policies

1. Go to **Authentication → Policies** (left sidebar).
2. Confirm that RLS is enabled on all 5 tables: `profiles`, `umbrellas`, `menu_items`, `orders`, `app_settings`.
3. Each table should show the policies defined in the migration.

---

## Build for Production

```bash
pnpm build
pnpm start
```

---

## Project Structure

```
app/[locale]/
  menu/[umbrellaId]/       — Customer menu (public)
  order-status/[orderId]/  — Live order status (public)
  worker/                  — Worker portal (PIN-gated)
  owner/                   — Owner dashboard (auth-gated)
    orders/
    menu-items/
    umbrellas/
    settings/
  login/
  change-password/
components/
  menu/                    — Customer-facing components
  worker/                  — Worker portal components
  owner/                   — Owner dashboard components
  shared/                  — Shared UI (LanguageToggle)
lib/
  supabase.ts              — Browser + server + service role clients
  database.types.ts        — TypeScript types for all tables
messages/
  en.json                  — English translations
  ar.json                  — Arabic translations
supabase/migrations/
  001_initial_schema.sql   — All tables, RLS, seed data
```
