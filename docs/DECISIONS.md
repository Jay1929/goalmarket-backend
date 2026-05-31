# Architecture Decisions

## Keep The Layered Express Architecture

Decision: Keep the existing `router -> controller -> service -> schema` structure.

Why: The project already uses this pattern consistently, and it is easy to audit. It lets route definitions, request handling, business rules, and Mongoose persistence stay separate.

Risk: The `models` folder actually contains service classes, which can confuse new contributors.

Alternative: Rename folders to `services`, but that would be a larger refactor and was not required for the migration.

## Keep REST And EJS Instead Of Introducing GraphQL

Decision: Continue using REST JSON endpoints for the public app and EJS for the admin panel.

Why: No GraphQL layer exists in the codebase. Existing frontend/admin behavior depends on REST routes and EJS forms/scripts.

Risk: REST route semantics are not fully consistent yet, such as `POST /order/update`.

Alternative: Introduce GraphQL later, but that would be a new API surface and require frontend changes.

## Keep MongoDB And Mongoose

Decision: Preserve MongoDB/Mongoose schemas and collections.

Why: The backend is already built around Mongoose models, upload paths, member records, products, orders, order items, views, and sessions.

Risk: Existing typo fields such as `memberAdress` remain in the schema.

Alternative: Rename and migrate database fields, but that requires a coordinated data migration and frontend compatibility work.

## Preserve Public Route And Field Compatibility

Decision: Do not rename public API fields or route shapes during backend hardening.

Why: The current frontend/admin code depends on existing names. Compatibility is more important than cosmetic cleanup during a risk-reduction pass.

Risk: Some legacy names and typos remain visible to developers.

Alternative: Perform a later versioned API/schema migration.

## Use `SHOP` As The Admin/Shop Account Type

Decision: Replace the old restaurant account type with `MemberType.SHOP`.

Why: The new business domain is a football/futsal shop, and admin access is currently shop-owner style access.

Risk: There is no separate fine-grained admin role.

Alternative: Add an explicit `ADMIN` role later if the product needs multi-role admin permissions.

## Keep Dual Authentication

Decision: Keep JWT cookie auth for public/member APIs and Mongo-backed Express sessions for admin/EJS.

Why: This matches the existing split between JSON APIs and server-rendered admin pages.

Risk: Two auth systems require careful cookie and CSRF handling.

Alternative: Move all auth to one mechanism, but that would require broader route and frontend changes.

## Use Minimal JWT Payloads

Decision: Sign a minimal token payload instead of the full member document.

Why: It reduces sensitive/stale data in tokens and supports safer auth checks.

Risk: Some payload fields are still redundant because protected routes reload the member from MongoDB.

Alternative: Sign only member id in a future cleanup.

## Reload Active Member On Protected Routes

Decision: `verifyAuth` reloads the current active user from MongoDB after JWT verification.

Why: Blocked or deleted users should not stay authorized until token expiry.

Risk: Each protected request now performs a DB lookup.

Alternative: Use short-lived tokens plus revocation/session state, but that adds operational complexity.

## Harden Cookies

Decision: Set auth and session cookies with `httpOnly`, `sameSite: "lax"`, and `secure` in production.

Why: Cookies authenticate requests, so they should be protected from JavaScript access and hardened for production transport.

Risk: `sameSite: "lax"` still allows some top-level navigations.

Alternative: Use `sameSite: "strict"` if future UX confirms cross-site flows are unnecessary.

## Restrict CORS Origins

Decision: Replace permissive CORS with local development support and `CORS_ORIGINS` allowlisting.

Why: Credentialed requests should not be accepted from arbitrary origins.

Risk: Production will reject browser requests if `CORS_ORIGINS` is misconfigured.

Alternative: Use a wider wildcard policy, but that is unsafe with credentials.

## Add Backend-Only Admin CSRF Protection

Decision: Protect unsafe admin methods by requiring same-host `Origin` or `Referer`, including proxy host awareness.

Why: This improves CSRF protection without editing EJS templates or admin JavaScript.

Risk: This is not as strong as token-based CSRF and depends on headers being present and accurate.

Alternative: Add token-based CSRF in a coordinated frontend/admin form update.

## Compute Order Prices Server-Side

Decision: Ignore client-supplied `itemPrice` and compute order totals from DB product prices.

Why: Client-provided prices allow price tampering.

Risk: Order item records store the price at order time, so price history depends on this server-computed snapshot.

Alternative: Store only product ids and derive prices later, but that would make historical order totals unstable.

## Validate Stock And Decrement In A Transaction

Decision: Validate product existence, sellable status, quantity, and stock; decrement stock with conditional updates inside a MongoDB transaction.

Why: Orders must not oversell or leave partial data.

Risk: MongoDB transactions require a replica set or sharded deployment.

Alternative: Use single-document atomic updates without full transactions, but that would not protect multi-write order creation as cleanly.

## Use Explicit Member Update Allowlists

Decision: Public member updates and admin user edits now allow only specific fields.

Why: Passing request bodies directly into Mongo updates can allow unsafe password, role, status, or points changes.

Risk: New legitimate update fields must be added intentionally.

Alternative: Continue broad updates with validation, but this is less safe.

## Keep Admin Login Restricted To Active Shops

Decision: Admin login requires `MemberType.SHOP` and `MemberStatus.ACTIVE`.

Why: Blocked, deleted, or non-shop accounts should not get admin sessions.

Risk: If a separate admin role is added later, login logic must change.

Alternative: Use a dedicated admin model or role-based access control system.
