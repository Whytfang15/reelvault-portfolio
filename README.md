# ReelVault — Shivam's Video Editor Portfolio

A Netflix-style portfolio website for YouTube video editor Shivam, built with Next.js, TypeScript, Tailwind CSS, and Supabase.

## Features

### Public Site
- Cinematic dark interface with original "ReelVault" brand identity
- Hero section showing Shivam's name, title, and featured project with backdrop
- Horizontal scrolling category rows (Netflix-style) — hidden when empty
- Project cards with hover effects and thumbnails
- Project detail modal with embedded video player
- About section with skills overview
- Contact form
- Fully responsive (mobile to desktop)

### Admin Dashboard
- Secure login (email/password via Supabase Auth)
- Protected dashboard at `/admin`
- Create, edit, and delete projects
- Upload thumbnail images (Supabase Storage)
- Set title, description, category, video URL, featured status, display order
- Publish/draft toggle
- Reorder projects with arrow buttons
- Live video preview before publishing
- Toggle featured/published state from the list

### Video Support
- **YouTube**: auto-detected and embedded via iframe
- **Vimeo**: auto-detected and embedded via iframe
- **Google Drive**: auto-detected and embedded via preview iframe
- **Direct video URLs**: played via HTML5 `<video>` element
- URL validation with helpful fallback for unparseable links
- Auto-generated YouTube thumbnails when no custom thumbnail is uploaded

## Before You Launch — Replace These

1. **About section bio**: Edit `components/about-section.tsx` — replace the placeholder paragraphs with your real story
2. **Contact email**: Edit `components/contact-section.tsx` — replace `shivam@example.com` with your real email
3. **Social links**: Edit `components/contact-section.tsx` — replace the `#` hrefs with your real profile URLs
4. **Contact form delivery**: The form shows a success toast but doesn't send real email yet. Connect an email service (e.g. Resend) via an edge function to enable delivery
5. **Add your projects**: Log in to `/admin`, create projects with your real video URLs

## Tech Stack
- Next.js 13 (App Router) + TypeScript
- Tailwind CSS + shadcn/ui components
- Supabase (database, auth, storage)
- Lucide React icons

## Getting Started

### Environment Variables

The following are pre-populated in `.env`:

```
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-supabase-anon-key>
```

### Install & Run

```bash
npm install
npm run dev
```

### Admin Account Setup

1. Go to `/admin/signup` to create your admin account
2. Or sign in at `/admin/login` if you already have one
3. Once logged in, you'll be redirected to `/admin` (the dashboard)

### Adding Projects

1. Log in to the admin dashboard
2. Click "New Project"
3. Fill in the title, description, category, and video URL
4. Optionally upload a thumbnail image
5. Toggle "Featured" to show in the hero section
6. Toggle "Published" to make it visible on the public site
7. Set display order to control position within category rows
8. Click "Preview Video" to verify the embed works before saving

## Database Schema

### `categories` table
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| name | text | Display name |
| slug | text | URL-safe identifier |
| display_order | int | Row order on homepage |
| created_at | timestamptz | Creation timestamp |

### `projects` table
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| title | text | Project title |
| description | text | Long description |
| category_id | uuid | FK to categories |
| video_url | text | Full video URL |
| video_type | text | youtube/vimeo/gdrive/direct |
| thumbnail_url | text | Thumbnail image URL |
| is_featured | boolean | Show in hero |
| display_order | int | Sort order |
| published | boolean | Visible on public site |
| created_at | timestamptz | Creation timestamp |
| updated_at | timestamptz | Last update timestamp |

### Security (RLS)
- **Public read**: visitors can read published projects and all categories
- **Admin write**: only authenticated users can create/update/delete
- **Admin read all**: authenticated users see draft projects too
- Storage bucket `thumbnails` is public-readable, authenticated-write

## Deployment on Vercel

1. Push this repository to GitHub
2. Go to [vercel.com](https://vercel.com) and import the repo
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy — Vercel auto-detects Next.js
5. You'll get a free `.vercel.app` URL

## Project Structure

```
app/
  page.tsx              # Public homepage
  layout.tsx            # Root layout with fonts + auth provider
  globals.css           # Global styles + theme
  admin/
    page.tsx            # Admin dashboard (protected)
    login/page.tsx      # Login page
    signup/page.tsx     # Signup page
components/
  navbar.tsx            # Public site navbar
  featured-hero.tsx     # Hero section with name + featured project
  category-row.tsx      # Horizontal scrolling row
  project-card.tsx      # Project thumbnail card
  project-modal.tsx     # Video detail modal
  project-form.tsx      # Admin create/edit form
  about-section.tsx     # About section
  contact-section.tsx   # Contact form section
  footer.tsx            # Site footer
lib/
  supabase-client.ts    # Supabase singleton + types
  auth-context.tsx      # Auth context provider
  video-utils.ts        # Video URL parsing + embed detection
  utils.ts              # cn() utility
```
