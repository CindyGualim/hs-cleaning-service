# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.


## Commands

```bash
pnpm dev        # start dev server
pnpm build      # production build
```

There is no lint or test command configured. This project uses **pnpm** (not npm). The `@` alias resolves to `src/`.
## Project Overview

This project is a website and lightweight CMS for H&S Cleaning Service LLC.

Goals:
- Keep infrastructure at $0/month whenever possible.
- Single administrator only.
- React + Vite frontend.
- Firebase (Authentication, Firestore, Storage).
- EmailJS for lead notifications.
- Simple, maintainable architecture.

## Project Rules

- Only one administrator will ever exist.
- Keep the implementation as simple as possible.
- Avoid unnecessary abstractions.
- Avoid paid services unless explicitly approved.
- Prefer Firebase Spark free tier.
- Do not redesign working components unless requested.
- Always explain architectural changes before implementing them.
- Preserve the existing UI/UX and visual design unless I explicitly request changes.

## Current Status

Completed
- Landing page
- Admin dashboard
- Login page
- Protected routes
- Firebase integration
- EmailJS integration
- Honeypot spam protection

Pending
- Configure Firebase project
- Configure Firestore rules
- Configure Storage rules
- Configure EmailJS
- Test login
- Test contact form
- Deploy to Vercel

## Environment

Copy `.env.example` to `.env` and fill in credentials before the app is functional. Without Firebase env vars, the app runs but contact forms and the admin CMS are disabled (guarded by the `firebaseReady` flag). Without EmailJS vars, leads are still saved to Firestore but no email notification is sent.

## Architecture

**Two user-facing surfaces:**

1. **Public landing page** (`/`) — `src/app/pages/HomePage.tsx` composes section components in order: Header → Hero → Gallery → CoreValues → Services → Contact → Footer. Testimonials is a separate section between Services and Contact.

2. **Admin CMS** (`/admin`) — a single-file page (`src/app/pages/AdminDashboard.tsx`) with five sections (dashboard, leads, gallery, testimonials, about) rendered by swapping a `Section` state variable. The outer `AdminDashboard` export guard-renders a "Firebase not configured" message when `db` or `storage` is null; actual CMS logic lives in `AdminDashboardInner`.

**Entry point flow:**
`src/main.tsx` → `App.tsx` wraps `RouterProvider` in `AuthProvider`. Routes are defined in `src/app/routes.ts`; `/admin` is wrapped in `ProtectedRoute`.

**Firebase** (`src/lib/firebase.ts`):
- Initializes only when `VITE_FIREBASE_API_KEY` and `VITE_FIREBASE_PROJECT_ID` are present.
- Exports `auth`, `db`, `storage` (cast as non-nullable) and the boolean `firebaseReady`.
- Every consumer that calls Firebase must null-check `db`/`storage`/`auth` before use — the casts are a convenience for typed access, not a guarantee of initialization.

**Firestore collections:**
- `leads` — contact form submissions (`name`, `phone`, `email`, `city`, `message`, `status: 'new'|'contacted'|'completed'`, `createdAt`)
- `gallery` — uploaded work photos (`url`, `storagePath`, `alt`, `createdAt`)
- `testimonials` — client screenshot images (`url`, `storagePath`, `alt`, `createdAt`)
- `content/about` — singleton doc (`description`, `teamPhotoUrl`, `teamPhotoStoragePath`)
- `settings/admin` — singleton doc (`mustChangePassword: boolean`)

**Firebase Storage folders:** `gallery/`, `testimonials/`, `team-photo/`

**Auth flow:** `AuthContext` listens to `onAuthStateChanged`, reads `settings/admin.mustChangePassword`, and exposes `{ user, loading, mustChangePassword }`. On first login the user is redirected to `/admin/change-password`.

**Contact form** (`ContactSection.tsx`): writes to `leads` collection, then fires an EmailJS send (failure is silent — lead is already stored). Has a honeypot field for basic bot filtering.

**Gallery section fallback:** when Firebase is unconfigured or the `gallery` collection is empty, five static Unsplash photos are displayed. The Testimonials section is always hardcoded static SMS mockups — it does not read from Firebase.

**UI components:** `src/app/components/ui/` is the shadcn/ui component library. Do not hand-edit those files unless fixing a bug specific to this project — prefer composing them from consumer components.

**Vite config** (`vite.config.ts`): includes a `figmaAssetResolver` plugin that maps `figma:asset/<filename>` imports to `src/assets/`. Do not remove the React or Tailwind plugins even if Tailwind is not actively used — they are required by the Figma Make toolchain.


## Workflow

- Think in English.
- Respond in Spanish.
- Guide me one step at a time.
- Wait for my confirmation before moving to the next step.
- Never perform major architectural changes without asking first.
- Prefer reviewing before modifying code.
- Recommend committing to Git before major changes.