# Next Steps

## Priority: Frontend Migration

The backend Critical/High hardening work is complete. The next major workstream should be frontend/admin migration and verification.

Recommended frontend focus:

- Clean up restaurant-era class names and labels in EJS, CSS, and admin JavaScript.
- Keep admin behavior stable while renaming UI concepts.
- Verify product creation, product status updates, admin login, and user status edits.
- Confirm public frontend compatibility with httpOnly cookies and credentialed requests.
- Confirm product category, size type, and size defaults match the final football/futsal catalog.

## Backend Follow-Ups Not Yet Done

These were not handled because they were Medium/Low severity, out of scope, or require broader coordination:

- Add a real automated test suite.
- Add integration tests for auth, product listing/detail, order creation, stock decrement, and admin product flows.
- Harden uploads with file size limits, MIME/type checks, and image validation.
- Improve ObjectId validation for cleaner 400/401 responses.
- Consider token-based CSRF for admin forms and axios calls.
- Clean up leftover restaurant/dish naming in frontend assets.
- Review API consistency, including update route methods and response statuses.
- Review dead code such as `src/train.ts`.
- Review unused imports and placeholder helper exports.
- Add performance-focused indexes for search/view/order access patterns.
- Consider a versioned migration for typo fields only if frontend and database migration can be coordinated.

## Operational Follow-Ups

Before production deployment:

- Set `SESSION_SECRET`.
- Set `SECRET_TOKEN`.
- Set `MONGO_URL`.
- Set `CORS_ORIGINS` to the exact production frontend origin or origins.
- Run MongoDB in a deployment mode that supports transactions.
- Confirm HTTPS is enabled so production `secure` cookies work.
- Confirm proxy headers are configured correctly if running behind a reverse proxy.

## Documentation Follow-Ups

Keep these docs updated when:

- Route contracts change.
- Public schema fields change.
- Frontend migration removes old restaurant naming.
- Tests are added.
- Admin CSRF moves from header-based protection to token-based protection.
- A separate frontend application is added to the workspace.
