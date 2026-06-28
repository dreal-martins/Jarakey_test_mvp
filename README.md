# Jarakey MVP - Active Property Context with Role Drift

A React + TypeScript app demonstrating UI/server pairing, active context correctness, and graceful permission drift handling for a multi-property real estate access management system.

---

## Quick Start

```bash
npm install
npm run dev
```

The app starts at `http://localhost:5173`. MSW intercepts all API calls in the browser, no backend needed.

## Run Tests

```bash
npm test
```

## Stack

- **React 19 + TypeScript + Vite** - core app
- **Tailwind CSS v4** - styling via `@tailwindcss/vite`
- **MSW v2** - in-memory mock API (browser + test environments)
- **Vitest + React Testing Library** - test suite

---

## Reviewer Flow

1. Open the app. You'll see a paginated list of 16 properties (10 on page 1, 6 on page 2).
2. Optional: use the search bar to filter properties, or page through the list with the pagination controls.
3. **Select "Eko Pearl Towers"** - your Manager property. The app confirms the property role and takes you to the Action page.
4. **Click "Approve request"** - the Manager-only action succeeds (200 from the server).
5. **Click "Set Tenant"** in the Dev only panel. The server flips your role in memory and the UI updates immediately without a reload.
6. **Try "Approve request" again** - the button is replaced by the no-access message.
7. **Click "Set Manager"** to restore access, then go back to the property list and select another property to confirm context switching still works cleanly.

---

## README Questions

### 1. What is the minimum data the client needs to render a property-context-aware page safely?

The `property_id` and a freshly confirmed `role` for that property. The property ID must be present to send `X-Property-ID` on every subsequent request. The role must come from the server not assumed from cached state or URL params and should be re-confirmed at context switch time. Everything else (name, address) is display data and safe to fail gracefully.

### 2. Where should the active property context live in your app, and why?

In a React context (`PropertyContext`) at the app root, not in the URL or localStorage. The URL could be manipulated to set a property ID the user does not own. localStorage survives tab close and can reflect stale or revoked roles. React context is cleared on session end, co-located with the auth lifecycle, and can be updated synchronously when the server returns new role information. It is also the natural source of truth for the `X-Property-ID` header that flows into every API call.

### 3. What is the most dangerous frontend RBAC bug you can imagine in a system like this?

Caching the role on the client in localStorage, a context that never re-validates, or an optimistic `isManager` flag derived from the initial login payload and using it to skip the server check. The UI hides the button, the developer assumes hiding equals enforced, and the real endpoint never enforces independently. A user demoted to Tenant can still call `POST /action` with the correct `X-Property-ID` and succeed. In this app every call to `POST /action` is enforced server-side regardless of what the UI shows.

### 4. What should the frontend never trust from the user, the URL, or local storage?

- **From the URL**: the active property ID. A user can set `?propertyId=prop-001` in the URL even if they do not belong to that property.
- **From localStorage**: roles, permissions, or any authorization state. These survive session end and can be tampered with via DevTools.
- **From the client generally**: anything used to make an authorization decision. The client may hint the UI but the server must enforce. Never derive `canAct = role === 'Manager'` from client-held state alone without server confirmation on the action itself.

### 5. How do you keep the UI from white-screening when the server returns 403 mid-session?

Catch the 403 in the action handler, immediately re-fetch the role for the active property, call `updateRole()` to sync context, and show a toast explaining what happened. The user stays on the page, sees the action UI update to reflect their real role, and has a clear path forward. No error boundary fires. No reload. The pattern: **403 → re-fetch role → update context → inform user**.

### 6. How did AI help you complete this challenge, and where did you intentionally held it back?

**Used AI for:**

- Scaffolding repetitive component boilerplate (Skeleton, EmptyState, ErrorState, Pagination) where the pattern is well-established.
- Drafting seed data (12 property records) to satisfy the pagination requirement quickly.
- Generating initial TypeScript interfaces from the wire spec.

**Held back AI on:**

- The `transform.ts` boundary layer. This is the critical seam between wire types and UI types. Written by hand to ensure explicit field mapping, no silent `any` casts, and a throwing guard on unexpected role values.
- The `api.ts` header enforcement logic. The rule "no context-aware request without `X-Property-ID`" needed to be an explicit throw, not an optional-chaining pattern.
- The 403 drift recovery flow in `ActionPage`. The correct sequence (catch → re-fetch role → update context → toast) required deliberate sequencing.
- All test assertions. Written by hand to ensure they test the right behavior rather than implementation details.

### 7. What is the most important test you would write first, and why?

**`X-Property-ID` is present on all context-aware requests.**

This is the load-bearing contract of the entire system. If this header is absent or wrong, the server cannot determine which property the user is acting on, role enforcement breaks silently, and every other feature is untestable in a meaningful way. All other behaviors, pagination rendering, 403 recovery, role display, are only meaningful if the context header is wired correctly. Getting this test green first gives confidence that the client-server contract is correctly implemented before testing anything that depends on it.

---

## Project Structure

```
src/
  types/         # Wire types (snake_case) and UI types (camelCase)
  lib/
    transform.ts # Boundary: wire -> UI type translation (no silent casts)
    api.ts       # API client (enforces X-Property-ID, typed error handling)
  mocks/
    handlers.ts  # MSW in-memory handlers with mutable role state
    browser.ts   # MSW browser worker setup
    server.ts    # MSW node server for tests
  context/
    PropertyContext.tsx  # Active property + role state
    ToastContext.tsx     # Global toast notifications
  components/ui/
    Header.tsx           # Header Layout
    Skeleton.tsx         # Loading skeleton + PropertyCardSkeleton
    Pagination.tsx       # Reusable paginator
    RoleBadge.tsx        # Manager / Tenant badge
    EmptyState.tsx       # Empty list state
    ErrorState.tsx       # Retryable error state
    Toast.tsx            # Toast item + container
    PropertyCard.tsx     # Property list card
  pages/
    PropertyPicker.tsx   # Paginated property list
    ActionPage.tsx       # Gated action + dev control
  test/
    setup.ts             # Vitest + MSW setup
    app.test.tsx         # Core behavioural tests (13 tests)
  App.tsx        # Root: providers + page state
  main.tsx       # MSW boot + React root
```
