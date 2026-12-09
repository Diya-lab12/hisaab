# Contact form: Supabase + email (Assignment 1, Basic track)

What it does: a visitor fills in the form on **/contact**. The site (1) saves the message as a new row in Supabase, (2) emails the site owner,
(3) emails the visitor an automatic reply. The row is saved first, so a message is never lost if email fails.

## One-time setup (about 10 minutes)

1. **Supabase.** Create a free project at supabase.com. Open **SQL Editor -> New query**, paste `supabase/contact_messages.sql`, click **Run**.
   It creates the `contact_messages` table (with a primary key `id`), turns **Row-Level Security ON**, and allows only one thing for the public key: adding a row.
   Nobody can read, edit or delete rows with the public key. You read the rows yourself in **Table Editor**.
2. **Keys.** Project Settings -> API: copy the **Project URL** and the public **anon / publishable** key. Never use the `service_role` key.
3. **Environment variables** (put them in `.env.local` on your computer and in **Vercel -> Settings -> Environment Variables**, for Production, then redeploy):
   `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and optionally `CONTACT_OWNER_EMAIL` (who gets the notification; default is the advocate review email).
   Email uses the `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` you already have (Gmail + app password).
4. Run `npm run dev`, open http://localhost:3000/contact.

## Test it (what to screenshot / record for Nexus)

1. Ask a friend or classmate to open the live **/contact** page and send a question using their own email address.
2. **Supabase row:** Table Editor -> `contact_messages` -> the new row (name, email, message, created_at). Screenshot it.
3. **Notification email:** open the owner inbox -> "Claimatic contact form: <name>". Screenshot it.
4. **Automatic reply:** ask your friend for a screenshot of their inbox -> "We got your message to Claimatic".
5. **RLS proof (optional, good for the video):** Authentication -> Policies -> `contact_messages` shows RLS enabled with a single INSERT policy.

## Files

- `supabase/contact_messages.sql`: table + RLS + the insert-only policy
- `app/api/contact/route.ts`: checks the message, saves the row, sends both emails (rate-limited; hidden "website" field catches bots)
- `components/ContactForm.tsx`, `app/contact/page.tsx`: the form
- `.env.example`: the new settings
