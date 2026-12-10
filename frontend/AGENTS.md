# frontend/AGENTS.md - DeliveryETA Web Client

- **Status:** Planned (Phase 3 - not yet implemented).
- **Integration Rule:** Must connect to the real FastAPI backend (`VITE_API_BASE_URL`). No hardcoded or mocked ETA predictions presented as live inference.
- **UX Requirements:** Must implement responsive layout, loading states, inline validation for zone IDs (`1..263`) and departure time, clear error handling, and transparent display of proxy limitations.
