# Voyage — AI Travel Planner

A multi-user web app that generates a full day-by-day travel itinerary, a
realistic budget breakdown, hotel suggestions, and a weather-aware packing
checklist from a few inputs — and lets you edit the plan afterward.

Built for the Full Stack Engineering Assessment.

---

## 1. Project overview

A user registers, fills in a destination, trip length, budget tier, and
interests, and an AI agent (Google Gemini) returns a structured itinerary,
a cost estimate, three hotel options, and a packing list. From the
dashboard the user can add or remove individual activities, ask the agent
to regenerate a single day with free-text feedback (e.g. *"more outdoor
activities"*), and check off packing items. Every trip is scoped to its
owner — no user can read or modify another user's data.

## 2. Tech stack

| Layer | Choice |
|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript + Tailwind CSS |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT (access token) + bcrypt password hashing |
| AI agent | Google Gemini (`gemini-2.5-flash`), JSON-mode generation |

This matches the assessment's preferred stack exactly. Gemini was used for
the agent because it has a generous free tier and a native
`responseMimeType: "application/json"` mode, which removes a whole class
of "the model wrapped its JSON in prose" parsing bugs.

## 3. Repository structure

```
ai-travel-planner/
├── backend/             # Express API
│   ├── config/db.js
│   ├── middleware/       # auth.js (JWT), errorHandler.js
│   ├── models/           # User.js, Trip.js
│   ├── controllers/      # authController.js, tripController.js
│   ├── routes/           # authRoutes.js, tripRoutes.js
│   ├── utils/            # geminiClient.js (retry/backoff), prompts.js
│   └── server.js
└── frontend/             # Next.js app
    └── src/
        ├── app/          # /, /login, /register, /dashboard
        ├── components/   # CreateTripForm, ItineraryDayCard, PackingList…
        ├── context/      # AuthContext
        ├── utils/api.ts  # fetch wrapper with auth header injection
        └── types/        # shared TS types
```

## 4. Setup instructions

### Prerequisites
- Node.js 18+ and npm
- A MongoDB connection string (local `mongod` or a free MongoDB Atlas cluster)
- A free Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey)

### Backend (local)
```bash
cd backend
npm install
cp .env.example .env        # then fill in MONGO_URI, JWT_SECRET, GEMINI_API_KEY
npm run dev                 # http://localhost:5000
```

### Frontend (local)
```bash
cd frontend
npm install
cp .env.local.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:5000
npm run dev                        # http://localhost:3000
```

### Deployed
1. **Backend** — deploy `backend/` to Render or Railway. Set the
   environment variables from `.env.example` in the provider's dashboard
   (`MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `CLIENT_ORIGIN` set to
   your deployed frontend URL).
2. **Frontend** — deploy `frontend/` to Vercel, with
   `NEXT_PUBLIC_API_URL` pointed at the deployed backend URL.
3. Confirm CORS: the backend only accepts requests from the origin(s)
   listed in `CLIENT_ORIGIN`.

> **Deployment link:** _add your live URL here before submitting_
> **Video walkthrough:** _add your video link here before submitting_

## 5. Architecture

```
Next.js client  →  Express API  →  MongoDB
                        │
                        └──→ Gemini API (itinerary / day regeneration)
```

- The client never talks to Gemini directly — the API key only ever lives
  on the server, in `process.env`.
- `utils/geminiClient.js` is the single chokepoint for all model calls. It
  forces JSON output and retries transient failures (HTTP 429 / 5xx) with
  exponential backoff (1s → 2s → 4s → 8s) before surfacing a clean error
  to the client.
- `utils/prompts.js` defines the JSON contract the model must return.
  Keeping prompts in one file means the contract is defined exactly once,
  not duplicated across controllers.

## 6. Authentication & authorization

- **Authentication**: `bcryptjs` hashes passwords (cost factor 12) before
  storage; the password hash is never returned from any endpoint
  (`select: false` on the schema field). On login, a JWT signed with
  `JWT_SECRET` is issued and stored client-side in `localStorage`.
- **Authorization / data isolation**: every protected route runs through
  `middleware/auth.js`, which verifies the JWT and attaches `req.user.id`.
  Every database query in `tripController.js` filters by
  `{ userId: req.user.id }` (or `{ _id, userId }` for single-document
  lookups) — so even if a user guesses another user's trip ID, the query
  simply returns nothing. This was deliberately done at the query level
  rather than with a post-fetch ownership check, since it's impossible to
  forget to add later.

## 7. AI agent design

Two prompts, both forced into strict JSON:
1. **Full itinerary generation** (`buildTripPrompt`) — takes destination,
   duration, budget tier, and interests, and asks for a day-by-day plan,
   3 hotels (Budget / Mid-range / Luxury), a 4-category budget breakdown,
   a one-line climate summary, and a packing list — all in one call, so
   trip creation is a single round trip.
2. **Single-day regeneration** (`buildRegenerateDayPrompt`) — sends the
   *existing* day plus the user's free-text instruction, and asks the
   model to rewrite only that day, keeping it consistent with the trip's
   destination and budget tier.

Both responses are parsed and persisted directly into the `Trip`
document's matching sub-schema, so the data shape never diverges from
what's actually rendered.

## 8. Creative feature: Weather-Aware Packing Assistant

**Problem it solves:** travelers reliably forget gear that's specific to
either the climate or the planned activities (rain gear for a wet
destination, hiking boots for a planned trek, sunscreen for a beach day).
Generic "packing list" templates don't know what's actually on your
itinerary.

**How it works:** the same generation call that builds the itinerary also
produces a `climateSummary` and a `packingList`, categorized into
Documents / Clothing / Gear / Other, informed by both the destination's
typical climate *and* the specific activities just generated (e.g. it
adds hiking boots only if a hike was actually planned for that trip).
The checklist is interactive — checking an item persists immediately via
`PUT /api/trips/:id`, scoped to the trip's owner like everything else.

This was chosen over a separate bolt-on feature because it reuses the
same single AI call (no extra latency or API cost) and turns the
itinerary's content into something directly useful.

## 9. Key design decisions & trade-offs

- **One AI call per trip, not one per section.** Generating itinerary +
  hotels + budget + packing list in a single Gemini call (instead of four
  separate calls) is cheaper, faster, and guarantees internal consistency
  (e.g. the packing list reflects activities the model actually planned).
  The trade-off: a single malformed JSON response fails the whole trip
  creation rather than just one section — mitigated by retrying with
  backoff and `responseMimeType: "application/json"`.
- **JWT in `localStorage`, not an HTTP-only cookie.** Simpler to implement
  correctly across two separately-deployed origins (Vercel + Render)
  without extra cookie/CORS configuration. The trade-off is XSS exposure;
  in a production system I'd move to an HTTP-only cookie with a CSRF
  token instead.
- **Generic `PUT /api/trips/:id`** for activity add/remove and packing
  toggles, rather than a dedicated endpoint per mutation. Fewer routes to
  maintain, and the frontend already has the full updated trip object in
  memory to diff against. The trade-off is less granular validation per
  operation type — acceptable here since the allowed-fields whitelist in
  the controller already prevents arbitrary field injection.
- **Day regeneration is targeted, not a full re-roll.** Sending only the
  day being edited (not the whole trip) keeps the prompt small and keeps
  every other day untouched, so a user's earlier manual edits to Day 1
  survive a Day 3 regeneration.

## 10. Known limitations

- No automated test suite — given the time box, manual verification
  followed the checklist in the original spec (missing-token → 401,
  cross-user isolation, retry/backoff behavior, responsive layout).
- No email verification or password-reset flow.
- The AI agent has no live pricing data — budget and hotel estimates are
  the model's best general knowledge, not a live pricing API, and should
  be read as a planning aid rather than a quote.
- No rate limiting on the AI generation endpoint, so a user could
  trigger many expensive Gemini calls in quick succession; this would be
  the first thing to add before any real production use.
