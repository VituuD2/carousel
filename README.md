# Carousel Preview Studio

Internal web app for building Supabase-backed Instagram-style carousel previews. Users can create simulated profiles, create posts, upload private media, reorder slides, and open a desktop preview inspired by Instagram Web.

## Stack

- Next.js App Router, TypeScript, Tailwind CSS
- Supabase Auth, Postgres, private Storage
- shadcn/ui-style local components, lucide-react
- react-hook-form, zod
- dnd-kit for slide ordering

## Install

```bash
npm install
```

## Environment

Copy `.env.example` to `.env.local` and fill in:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

The service role key is reserved for backend-only administrative needs. Do not expose it in the browser.

## Supabase Setup

Apply the migration in `supabase/migrations/20260601120000_initial_schema.sql` with the Supabase CLI:

```bash
supabase db push
```

Or paste the SQL into the Supabase SQL editor. The migration creates:

- `profiles`
- `posts`
- `post_slides`
- RLS policies for authenticated owner-only access
- private Storage buckets `profile-avatars` and `post-media`
- Storage policies scoped by the first path folder, which is the authenticated user id

## Run Locally

```bash
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000).

## Build

```bash
npm run build
```

## Core Flow

1. Sign up or log in at `/login`.
2. Create a simulated Instagram profile at `/profiles/new`.
3. Create a post at `/posts/new`.
4. Upload images or videos in the post editor.
5. Drag slides to reorder them.
6. Open `/posts/[id]/preview` to inspect the Instagram Web-style carousel preview.
7. Create a public preview link from the post editor or preview page when someone without an account needs read-only access.

Media is stored privately in Supabase Storage and rendered through backend-generated signed URLs.
