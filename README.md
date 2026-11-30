# JamRights

JamRights helps people in Jamaica organize a legal matter, record important dates and find official legal resources. The Vite and React application runs on the web and is packaged for iOS and Android with Capacitor.

## Local setup

1. Install Node 22.12 or later and run `npm ci`.
2. Copy `.env.example` to `.env.local` and supply the Supabase URL and browser-safe publishable key. Use a development project for testing. Never put a server credential in a `VITE_*` variable.
3. Apply the migrations in `supabase/migrations` to the development project. Enable email authentication and, if used, configure the Google provider. Set the local Site URL and allow its exact `/auth/callback` URL in the Supabase Auth redirect list.
4. Run `npm run dev`. Use `npm run lint` and `npm run build` before shipping. A local Supabase instance can run the matter authorization tests with `supabase test db`.

## Deployment

Apply the matter and quiz-scoring migrations to a new Supabase project before publishing the frontend. The Railway production hostname uses the project’s publishable configuration when build-time values are absent. Set both environment values to override it. Production already has the matter schema, recorded as `20261129193516` by the Supabase Management API. Check migration history before pushing to an existing database. The workspace loads and saves real account data and shows an error if the table cannot be reached. Configure the web host to serve `index.html` for React Router paths such as `/matters/new` and `/matters/:id`.

Deploy the `jamrights-api` Edge Function for the daily quiz and leaderboard. It validates signed-in calls with Supabase Auth. Set the Site URL and the exact `/auth/callback` redirect for the deployed origin. Rotate any WiPay credentials committed in the original prototype and any Hugging Face token that was previously built into a deployed client. The source cleanup leaves earlier Git revisions and existing builds in place.

## Matter data

A matter stores the owner's summary, evidence notes, a date entered by the user, and open or closed status. Supabase row-level security enforces owner-only reads and writes. The workspace uses a revision column to detect concurrent edits. Legal resource links are available before sign-in. The website does not collect evidence files or initiate consultations or payments.

## Community operations

The homepage is the public discussion feed. Signed-in members can post under a nickname, like, comment, report content and remove their own posts or comments. Private matter notes remain in My workspace. Removing a discussion also removes its comments, requests and messages.

Lawyers apply from the Lawyer desk. A trusted project operator assigns moderator access in the Supabase SQL Editor using the confirmed JamRights account ID of the person responsible for moderation:

```sql
insert into jr_discussion.staff (owner_id)
values ('<confirmed-moderator-account-uuid>')
on conflict do nothing;
```

Moderators use `/discussion/moderation` to review reports and applications. Confirm the applicant’s identity independently and check current practising status through the [General Legal Council register](https://www.generallegalcouncil.org/attorneys/practising-attorneys/) before clicking Approve. Verification expires after 90 days or at the end of the calendar year, whichever comes first. A discussion author must invite contact and accept an individual request before messaging can start. Users and lawyers can close an active conversation from My inbox.

Run the rollback-only authorization test with `supabase test db` after applying the community migration.

Signed-out visitors see a short homepage preview and open the account creation screen when they choose Like or Comment. Railway sign-up uses Google. Enable `VITE_EMAIL_SIGNUP=true` only after configuring a custom SMTP provider for production confirmation emails.
