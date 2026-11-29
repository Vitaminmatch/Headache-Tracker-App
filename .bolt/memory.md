# Project memory

## Product intent & audience

- Headache logging/tracking application for individual authenticated users.
- Users can create, view, edit, and delete personal headache records.

## Brand personality & voice

- UI and user-facing communication in Japanese.
- Technical/explanatory responses are concise, structured (tables/bullets), and helpful.

## Visual design & UX direction

- CRUD actions spread across feature files rather than a single API/service layer:
  - `RecordForm.tsx` — create & update input form.
  - `RecordNewPage.tsx` — new record entry page.
  - `RecordDetailPage.tsx` — single-record view, edit trigger, delete with confirmation dialog.
  - `useHeadacheLogs.ts` — hook for listing/querying records.
- Data operations performed directly against Supabase `headache_logs` table, scoped to the authenticated user.

## Decisions, constraints & rationale

- Backend: Supabase; table `headache_logs`; auth-user filtering enforced on all queries.
- Reads use Supabase `select` and `select.eq(...).maybeSingle()` patterns.
- Delete guarded by a confirmation dialog for safety.
- No dedicated API/repository layer yet; Supabase calls are inline in components/hooks. Refactoring into e.g. `src/lib/headacheLogsApi.ts` is a proposed option, not yet requested.

## Open questions & assumptions

- Whether to introduce a consolidated API/service layer for CRUD is unresolved; user has not requested it.
- Exact field schema of `headache_logs` not yet captured in memory.
- Auth flow/provider details not yet confirmed.