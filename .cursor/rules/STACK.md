# STACK.md — airclaim-frontend

> Reference document. Describes the technology choices for the AirClaim X frontend and the reasoning behind each decision.

---

## Core Framework

**Next.js 14 (App Router)**

- Handles both the client portal and ops dashboard in a single codebase
- App Router enables layouts, nested routing, and server components out of the box
- API routes are not used here — all data fetching goes through the FastAPI backend
- Server Components are used where possible to reduce client-side JS

---

## Language

**TypeScript (strict mode)**

- All files use `.ts` or `.tsx`
- No `any` types — define interfaces for all data shapes
- Shared types live in `/types` and are imported across the app

---

## Styling

**Tailwind CSS v3**

- Utility-first, no separate CSS files unless unavoidable
- Custom design tokens defined in `tailwind.config.ts`
- No inline `style` props unless dynamic values require it (e.g. calculated widths)
- Dark theme by default — AirClaim X uses a dark UI

---

## Component Library

**shadcn/ui**

- Unstyled, accessible components built on Radix UI
- Components are copied into `/components/ui` and owned by the project
- Customised via Tailwind — not overridden with custom CSS
- Used for: dialogs, dropdowns, tooltips, tables, forms

---

## State Management

**React built-ins first**

- `useState` and `useReducer` for local state
- `useContext` for lightweight global state (auth, user role)
- No Redux or Zustand for MVP — add if complexity demands it

---

## Data Fetching

**fetch + SWR**

- Server Components use `fetch` directly with Next.js caching
- Client Components use `SWR` for data that needs revalidation or real-time feel
- All API calls go to the FastAPI backend at `NEXT_PUBLIC_API_URL`
- Auth token attached via a custom `fetcher` wrapper

---

## Real-time

**WebSockets (native browser API)**

- Ops dashboard connects to FastAPI WebSocket endpoint for live mission status
- Connection managed in a custom `useMissionSocket` hook
- Reconnect logic built into the hook with exponential backoff

---

## Forms

**React Hook Form + Zod**

- All forms use React Hook Form for state and validation
- Zod schemas define the shape and rules — shared with backend types where possible
- No uncontrolled inputs outside of RHF

---

## PDF Viewing

**Native browser PDF viewer (iframe)**

- Report PDFs served as signed URLs from Cloudflare R2
- Rendered in an `<iframe>` for MVP — no custom viewer library
- Download button links directly to the signed URL

---

## Maps

**Mapbox GL JS**

- Used on the request submission form to preview geocoded address
- Lightweight embed — no full map dashboard for MVP
- API key stored in `NEXT_PUBLIC_MAPBOX_TOKEN`

---

## Authentication

**Supabase Auth (JWT)**

- Supabase issues the JWT on login
- Token stored in httpOnly cookie via Supabase SSR helpers
- FastAPI validates the JWT on every request
- Role (`client` / `operator` / `admin`) stored in Supabase `user_metadata`
- Middleware in `middleware.ts` protects routes based on role

---

## Deployment

**Vercel**

- Connected to `main` branch — auto-deploys on push
- Preview deployments on every PR
- Environment variables managed in Vercel dashboard
- Edge runtime not used — standard Node.js runtime

---

## Environment Variables

```env
NEXT_PUBLIC_API_URL=https://api.airclaimx.com
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_MAPBOX_TOKEN=
```

---

## What is NOT in this repo

- No backend logic
- No database queries
- No Roboflow calls
- No PDF generation
- No drone integration

All of the above live in `airclaim-backend`.
