@AGENTS.md

# Project: Apparel E-Commerce Platform (Client Handover Ready)

## Tech Stack
- **Backend** (`backend/`): Python 3.11+, FastAPI, SQLAlchemy 2.0 (async), `asyncpg`, Pydantic v2, Alembic
- **Database:** Supabase PostgreSQL (`ap-southeast-1`, transaction pooler on port 6543). Row Level Security is ON for every table with no policies: the API connects directly as `postgres`, and the public Supabase REST API must stay closed.
- **Media storage:** Cloudflare R2 / S3 via `boto3` presigned PUT URLs. Never stream video uploads through FastAPI.
- **Frontend** (`frontend/`, source in `frontend/src/`): React 19, Vite, Tailwind 4, Lucide icons, `fetch` via `frontend/src/api.ts` (no Axios)
- **Auth:** JWT access token + rotating refresh token. Email/password, phone OTP (BD SMS gateway hook), Facebook login.
- **Payments:** Cash on Delivery + online gateway (UddoktaPay; bKash/Nagad/cards) with server-to-server webhook verification

## Mandatory workflows (ECC)
1. Follow the loop: plan -> test -> implement -> review -> verify.
2. Database (`postgres-patterns`, `database-reviewer`): keep `statement_cache_size=0` and `ssl=True` in `connect_args` (Supabase pooler; `DB_SSL=require` if certificate verification fails). Always `SELECT ... FOR UPDATE` (ordered by id) when deducting variant stock.
3. Security (`security-review`, `fastapi-reviewer`): never trust frontend prices. Verify webhooks (`RT-UDDOKTAPAY-API-KEY` header plus server-side `verify-payment`) and keep them idempotent.
4. Frontend (`frontend-patterns`, `react-reviewer`): product videos lazy-load (`preload="metadata"`, `playsInline`); size pills (S, M, L, XL, XXL) disable out-of-stock variants.
5. Tests (`tdd-workflow`): target 80%+ coverage on checkout concurrency, auth and payment webhooks before marking a task complete.

## Hard rules
- Never commit `backend/.env` or print its contents (it holds the database password).
- No destructive database operations (TRUNCATE/DELETE on real data) without an explicit user go-ahead.

## Status notes (update as work lands)
- Backend tests: 47 passing in `backend/tests/` (checkout race, webhooks, auth, admin, sweeper), 92% coverage. They use a throwaway schema (locally) or a Postgres service container (GitHub Actions) and never touch real data. Run: `cd backend && pytest --cov=app`.
- Admin panel (step 4): with a Supabase session it calls Postgres functions `admin_*` (Alembic 0007, `frontend/src/adminApi.ts`); each refuses non-admins and Google-signed-in admins. Tables stay closed to the REST API. R2 presigned uploads and change-password still use the API. `VITE_ADMIN_SOURCE=api` reverts.
- Storefront: product page (gallery, lazy video, live stock size pills), Facebook button (needs `VITE_FACEBOOK_APP_ID`), payment return page, BD phone validation are built.
- Still needs real credentials to verify: R2 uploads, UddoktaPay sandbox, SMS provider, Facebook app. See `HANDOVER_GUIDE.md` and `PLAN.md`.
- Customer order tracking (`/track`, `frontend/src/TrackPage.tsx`, `orderTracking.ts`): Alembic 0010 adds `order_status_events` (filled by a trigger on `orders`), `my_orders()` (signed-in, own orders) and `track_order(number, phone)` (anon; first name only, no address/phone, locks an order's lookup after 8 wrong phones/hour). Linked from the header menus and the checkout success screen.
- Media uploads: admin photos/videos go straight to Supabase Storage (public bucket `media`, folder `products/`; only a password-signed-in admin may add files, via the `zy_media_admin_upload` policy + `is_admin_session()`, Alembic 0011; the bucket limits size and types). `frontend/src/admin/upload.ts` falls back to the API's R2 presign route. Password change goes through Supabase Auth (0009 copies the hash to `public.users`; `admin_whoami()` is from 0008).
- Who-am-I without the API: `fetchMe()` (signin.ts) asks the database function `my_profile()` (Alembic 0013) for a Supabase session; used by sign-in, page load and the admin guard. Email sign-up goes through Supabase Auth (`sbSignUp`) with the API as fallback. API-only leftovers (need the Render service): phone OTP, Facebook login, online payments, API-issued sessions.


## Storefront pages (multi-page)
Routes live in `frontend/src/App.tsx` (`StoreRoutes`): `/` home, `/shop` (category chips via `?category=`), `/new-arrivals`, `/collections/eid`, `/sale`, `/category/:name`, `/about`, `/services`, `/size-guide`, `/contact`; `/track`, `/admin` and `/checkout/result` are in `routes.tsx`. Page frame: `pages/PageShell.tsx`; list pages in `pages/ProductListPages.tsx`; info pages in `pages/InfoPages.tsx`. Use `components/SmartLink.tsx` for links that may be internal paths or external/tel. The size-guide measurements in `InfoPages.tsx` are placeholders to confirm.
`/product/:id` is a full page (`ProductPage.tsx`: info, size, quantity, live stock, Add to cart / Buy now / WhatsApp / Call, related pieces); the old product modal was removed. WhatsApp/Call use the placeholder number +880 1700-000000.
