# Polaris Landing Page

A static waitlist page for validating Polaris before building the full mobile app.

Goal: see whether 50 students, parents, or counselors will join the waitlist.

## Local Preview

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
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

This page can be hosted on GitHub Pages, Netlify, or Vercel as plain static files.

For GitHub Pages:

1. Push this repository to GitHub.
2. Go to Settings > Pages.
3. Set the source to the `main` branch and root folder.
4. Visit the generated Pages URL.
