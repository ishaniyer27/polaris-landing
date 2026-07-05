# Polaris Landing Page

A static waitlist page for validating Polaris before building the full mobile app. The page uses the original Polaris landing design from the student app prototype.

Goal: see whether 50 students, parents, or counselors will join the waitlist.

## Local Preview

Serve the folder locally:

```bash
python3 -m http.server 4173
```

## Supabase Waitlist Setup

1. Create a Supabase project.
2. Open the SQL editor.
3. Run `supabase/schema.sql`.
4. Copy `config.example.js` to `config.js`.
5. Add your Supabase project URL and public anon key.

The anon key is safe to use in a public landing page when Row Level Security is enabled.
This schema only allows anonymous inserts into `waitlist`; reading the list requires an authenticated Supabase user.

## Deploy

This page is deployed on Cloudflare Pages as `polaris-landing`.

To redeploy manually:

```bash
npx wrangler pages deploy . --project-name=polaris-landing --branch=main
```
