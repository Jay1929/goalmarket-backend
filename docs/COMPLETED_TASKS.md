# Completed Tasks

## Backend Architecture Review

Completed a backend audit of the Burak to GoalMarket migration.

Verified architecture:

- Node.js, Express 4, TypeScript.
- MongoDB through Mongoose.
- EJS admin panel.
- REST JSON public API.
- Layered structure: `router -> controller -> service -> schema`.
- Public JWT cookie auth and admin Mongo-backed session auth.

## Critical And High Backend Fixes

Completed fixes for the Critical and High findings from the backend audit.

Order creation:

- Product records are loaded from MongoDB.
- Client `itemPrice` is ignored.
- Order totals are computed from DB product prices.
- Product id, existence, sellable status, quantity, and stock are validated.
- Stock decreases with conditional updates.
- Order creation, order item creation, and stock decrement run in a MongoDB transaction.

Auth, cookies, and CORS:

- Access-token cookies are now `httpOnly`.
- Auth/session cookies use `sameSite: "lax"`.
- Cookies use `secure` in production.
- CORS no longer uses `origin: true`.
- CORS allows local development origins and configured production origins through `CORS_ORIGINS`.

JWT and protected routes:

- JWT payloads are minimal.
- Protected public routes reload the current active member from MongoDB.
- Blocked/deleted users cannot continue through protected routes with stale tokens.

Member/admin safety:

- Public member updates use explicit safe field allowlists.
- Admin user edits use explicit allowlists.
- Admin login requires an active `SHOP` account.

Admin CSRF:

- Unsafe admin methods require same-host `Origin` or `Referer`.
- The guard also accounts for `X-Forwarded-Host`.
- This was completed without frontend changes.

## Re-Audit Result

Re-audited only the previously reported Critical and High issues.

Result:

- Order pricing, stock validation, stock decrement, JWT, protected auth reload, member update allowlists, admin login restriction, auth cookies, and CORS were fixed or acceptably addressed.
- Admin CSRF was initially partially fixed because missing `Origin`/`Referer` was allowed.
- The remaining CSRF gap was then fixed by rejecting unsafe admin requests without `Origin` or `Referer`.

## Backend Smoke Checklist

Created a smoke test checklist using actual routes for:

- register
- login
- current user
- logout
- get products
- product detail
- category/filter/search
- create order
- admin login
- admin create/update product
- stock decrease after order

## Verification Commands

Commands run successfully after backend fixes:

```bash
npx tsc --noEmit
npm run build
```

`npm test` was also run during the backend work. It still fails because the current script is a placeholder:

```bash
echo "Error: no test specified" && exit 1
```

No real test suite is configured yet.

## Files Changed During Backend Hardening

Backend source files changed during the completed Critical/High hardening work:

- `src/app.ts`
- `src/controllers/member.controller.ts`
- `src/models/Auth.service.ts`
- `src/models/Member.service.ts`
- `src/models/Order.service.ts`

This documentation task creates only files under `docs/`.
