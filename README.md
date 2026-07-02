# Jarakey - Active Property Context with Role Drift

A React MVP demonstrating UI/server pairing, active property context management, and graceful permission drift handling for a multi-property real estate access management system.

## Quick Start

```bash
git clone https://github.com/data-baze/property-app.git
cd property-app
npm install
npm run dev
```

Tests:

```bash
npm test
```

## Stack

React 19, TypeScript, Vite, Tailwind CSS v4, Redux Toolkit (RTK Query), React Router v7, MSW v2, Vitest, React Testing Library.

## Architecture

```
src/
  types/          - Domain types + wire types (snake_case) + boundary transformers
  mocks/          - MSW handlers (browser + node)
  redux/
    slices/       - propertySlice (active context), uiSlice (toasts)
    api-slice/    - RTK Query base config + injected endpoints per domain
  components/
    ui/           - Reusable primitives (Button, Card, Skeleton, Pagination, EmptyState, ErrorState, Toast, RoleBadge)
    layouts/      - RootLayout, Header
  screens/
    properties/   - Property Picker (paginated list)
    dashboard/    - Dashboard (role-gated actions, dev control)
  test/           - Test setup + integration tests
```

### Key Design Decisions

- **RTK Query** for server state: automatic cache invalidation on role downgrade (via `invalidatesTags`), `refetchOnMountOrArgChange` to always get fresh role data.
- **`X-Property-ID` header injection** in the base query's `prepareHeaders` — guaranteed on every context-aware request without manual passing.
- **Dual role source**: the Redux slice holds `activeRole` for immediate UI updates (e.g., after 403), while RTK Query holds the server-confirmed role. The UI reads `activeRole ?? roleData?.role` so permission changes reflect instantly without waiting for a refetch.
- **MSW** for the mock API: runs identically in both browser (service worker) and tests (node interceptors). No separate mock server to start.
- **Boundary transformation**: explicit `PropertyWire` (snake_case) → `Property` (camelCase) transformer functions. No `as` casts on wire types.

## Mock Data

The app is seeded with **22 properties** (generated in `src/utils/data.ts`). Role assignments follow an odd/even rule:

| Properties                                           | Role    |
| ---------------------------------------------------- | ------- |
| Odd-numbered (`prop-001`, `prop-003`, … `prop-021`)  | Manager |
| Even-numbered (`prop-002`, `prop-004`, … `prop-022`) | Tenant  |

To test manager-only features (the "Perform Manager Action" button and Dev Control downgrade flow), select any odd-numbered property from the Property Picker.

## Flow

1. **Property Picker** — paginated list (10/page). Selecting a property sets `activePropertyId` in Redux and navigates to the dashboard.
2. **Dashboard** — fetches the user's role for the active property. Shows a "Perform Manager Action" button for Managers. Tenants see a message instead.
3. **Dev Control** — amber-bordered panel to trigger `POST /dev/downgrade`. Flips the active property's server-side role to Tenant. The UI updates immediately and the RTK Query cache is invalidated.
4. **403 Handling** — if the action endpoint returns 403 (role changed on server), the UI sets `activeRole` to Tenant immediately, shows a toast, and refetches the role. No reload, no white screen.

## AI Usage

AI (Claude Code) was used extensively for:

- **Scaffolding**: project config files (Vite, TypeScript, Tailwind), boilerplate components, RTK Query setup, MSW handler templates.
- **Test writing**: generating the test harness (`renderWithProviders`) and test structure.
- **Debugging**: diagnosing MSW URL resolution in jsdom (relative vs absolute URLs), fixing RTK Query cache vs slice state conflicts.

AI was held back for:

- **Architecture decisions**: the choice to use `activeRole` from the Redux slice as the primary render source (rather than solely the RTK Query cache) was a deliberate design decision to ensure 403 responses reflect immediately without waiting for a cache refetch cycle.
- **Security model**: the decision that the `X-Property-ID` header must be injected at the base query level (not per-endpoint) was a judgment call about defense-in-depth.
- **Test strategy**: choosing _which_ tests to write (header presence, 403 drift, pagination) over writing exhaustive unit tests was a prioritization decision.

---

## README Questions

### 1. What is the minimum data the client needs to render a property-context-aware page safely?

The active property ID and the user's current role for that property. The property ID is required to set the `X-Property-ID` header on every request. The role determines what actions to show. Both must come from the server — the client should never synthesize or assume either value.

### 2. Where should the active property context live in your app, and why?

In a Redux slice (`propertySlice`), because it's a cross-cutting concern needed by the API layer (header injection in `prepareHeaders`), the UI (conditional rendering based on role), and navigation (redirect if no property selected). Redux makes it accessible to all of these without prop drilling, and RTK Query's `prepareHeaders` can read it directly from the store via `getState()`.

### 3. What is the most dangerous frontend RBAC bug you can imagine in a system like this?

Caching a user's role on the client and using it to gate server requests without the server independently verifying. If the frontend trusts a cached "Manager" role after the server has downgraded it to "Tenant", the user could perform unauthorized actions until the cache expires or the page refreshes. The frontend should only use role for _display_ decisions; the server must enforce every action independently.

### 4. What should the frontend never trust from the user, the URL, or local storage?

The user's role or permission level. A property ID from the URL or local storage should only be used as an _identifier_ to fetch fresh data from the server — never as proof of authorization. Any role, permission flag, or access token stored client-side is a hint for UX, not a security gate. The server must re-validate on every mutating request.

### 5. How do you keep the UI from white-screening when the server returns 403 mid-session?

Catch the 403 in the mutation's error handler, immediately update the Redux slice to reflect the new role (so the UI re-renders to hide gated actions), show a toast explaining what happened, and trigger a role refetch to confirm the new state from the server. This gives the user a clear path forward (they can switch properties or continue as Tenant) without a reload or crash.

### 6. How did AI help you complete this challenge, and where did you intentionally hold it back?

See the "AI Usage" section above.

### 7. What is the most important test you would write first, and why?

The test verifying that a 403 response on the action endpoint causes the manager action button to disappear and the UI to reflect the Tenant role. This is the most important because it validates the core challenge requirement — permission drift safety. If this test passes, it proves that the UI/server pairing works correctly: the server enforces the gate, the client reacts to the rejection, and the user is never stuck on a broken screen. It covers the most dangerous failure mode (stale permissions) in a single assertion.
