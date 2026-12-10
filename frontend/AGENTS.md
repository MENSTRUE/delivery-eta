# frontend/AGENTS.md - DeliveryETA Web Client

- **Status:** Implemented (Phase 3).
- **Live Integration Rule:** All predictions, 24-hour curves, batch queues, and benchmark metrics must come from `src/services/api.ts` talking to `VITE_API_BASE_URL` (default `http://localhost:8000`). No mocked or fabricated inference numbers.
- **UI Standards:** Clean operational typography (`IBM Plex Sans` + `JetBrains Mono` with `tabular-nums`), zero emojis anywhere in the interface, responsive layout, explicit loading/error/empty states, and visible proxy claim boundaries.
