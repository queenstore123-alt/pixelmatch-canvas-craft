<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules (Queen Store)

- All UI text lives in `src/i18n/fr.ts` (source of truth + `Dictionary` type) and `src/i18n/ar.ts`; components read it via `useI18n().t`. Why: one place to translate, and the type forces Arabic to stay complete.
- Locale is client state (localStorage) applied to `<html lang dir>`; SSR always renders the default locale. Why: no locale in URLs, avoids hydration mismatch.
- Use logical Tailwind utilities (`ms-/me-/ps-/pe-/start-/end-`, `rtl:` variants) instead of left/right. Why: Arabic RTL must mirror correctly.
- Product data is read only through `src/services/products.ts` (TanStack Query options); it returns empty results until a backend is connected. Why: never show invented inventory; swap bodies for real queries later.
- Store contact details live in `src/config/store.ts` as `null` until provided; UI shows an "information coming soon" state. Why: no invented business information.
- Features without a backend (auth, orders, newsletter, contact form, reviews) render disabled with `BackendNotice`. Why: never simulate working functionality.
- Cart and wishlist are guest-only browser storage via `useShopState`. Why: works without a backend; move to the database when accounts exist.
- Page routes use French URL slugs (`/boutique`, `/panier`, …) and each defines its own `head()` via `pageMeta`.
