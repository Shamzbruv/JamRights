# JamRights

JamRights helps people in Jamaica organize a legal matter, record important dates and find official legal resources. The Vite and React application runs on the web and is packaged for iOS and Android with Capacitor.

## Local setup

1. Install Node 22.12 or later and run `npm ci`.
2. Copy `.env.example` to `.env.local` and supply the Supabase URL and browser-safe anonymous key. Use a development project for testing. Never put a server credential in a `VITE_*` variable.
3. Apply the migrations in `supabase/migrations` to the development project. Enable email authentication and, if used, configure the Google provider. Allow the web origin and its matter routes in the Supabase Auth redirect allow list.
4. Run `npm run dev`. Use `npm run lint` and `npm run build` before shipping. A local Supabase instance can run the matter authorization tests with `supabase test db`.

## Deployment

Apply `20261128010000_08_private_matters.sql` to the linked Supabase project before publishing the new frontend. The workspace loads and saves real account data and shows an error if the table cannot be reached. Configure the web host to serve `index.html` for React Router paths such as `/matters/new` and `/matters/:id`.

Deploy the updated `jamrights-api` Edge Function to disable legacy legal chat and remove the old embedding backfill action from the running API. Rotate any WiPay credentials committed in the original prototype and any Hugging Face token that was previously built into a deployed client. The source cleanup leaves earlier Git revisions and existing builds in place.

## Matter data

A matter stores the owner's summary, evidence notes, a date entered by the user, and open or closed status. Supabase row-level security enforces owner-only reads and writes. The workspace uses a revision column to detect concurrent edits. Legal resource links are available before sign-in. The website does not collect evidence files or initiate consultations or payments.
