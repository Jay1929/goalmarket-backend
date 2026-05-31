# Useful Codex Prompts From This Migration

## Backend Audit Prompt

Purpose: Review the backend after the restaurant-to-shop transformation.

Prompt summary:

```text
You are a senior backend reviewer specializing in ecommerce platforms, authentication systems, API design, and production readiness.

This backend was recently transformed from a restaurant platform into a football/futsal sports shop.

Before performing the review, determine the backend architecture, framework, and authentication approach used by the project.

Do not modify any files.

Perform a comprehensive backend audit covering architecture, auth, product/category/cart/order/user/admin flows, API consistency, validation, security, restaurant leftovers, dead code, runtime bugs, missing tests, performance, and frontend compatibility.

For every issue found, provide severity, location, description, impact, and recommended fix.
```

Expected output:

- Architecture confirmation.
- Authentication approach.
- Structured backend findings.
- Severity-ranked issues.
- Actionable fixes.

## Critical/High Backend Fix Prompt

Purpose: Implement only the most important backend fixes from the audit.

Prompt summary:

```text
Fix only the Critical and High severity backend issues from the audit report.

Do not touch frontend.
Do not perform large refactors.
Do not rename public API fields unless absolutely necessary.

Priorities:
- order pricing and stock safety
- safer cookies and CORS
- minimal JWT payloads and active-user reload
- member update allowlists
- active SHOP/admin login
- backend-only admin CSRF protection

After fixing, run build/typecheck/lint/tests if available and summarize changed files.
```

Expected output:

- Backend-only code changes.
- Passing `npx tsc --noEmit`.
- Passing `npm run build`.
- Note that `npm test` has no real test configured.

## Re-Audit Prompt

Purpose: Verify the Critical/High fixes without reviewing unrelated issues.

Prompt summary:

```text
Re-audit only the previously reported Critical and High backend issues.

Check whether each one is fully fixed or still partially risky.

Do not modify files.

Verify order totals, product validation, stock decrement, transaction safety, CORS, cookies, JWT payload, active user reload, update allowlists, admin login, and admin CSRF.

Return a table:
Issue | Fixed? | Evidence from code | Remaining risk | Recommendation
```

Expected output:

- Read-only evidence table.
- Clear fixed/partial status.
- Recommendations only for remaining risks.

## Remaining Partial Fix Prompt

Purpose: Fix only the remaining partially fixed Critical/High issue.

Prompt summary:

```text
Fix only the remaining partially fixed Critical/High issue from the re-audit.

Do not touch frontend.
Do not touch Medium/Low issues.
Do not refactor unrelated code.

After fixing:
- run npx tsc --noEmit
- run npm run build
- summarize exact changed files
```

Expected output:

- Tight backend-only patch.
- Passing typecheck and build.
- Exact changed files summary.

## Smoke Test Checklist Prompt

Purpose: Produce manual backend smoke tests using actual existing routes.

Prompt summary:

```text
Create a backend smoke test checklist using the actual existing routes.

Focus only on register, login, current user, logout, products, product detail, category/filter/search, create order, admin login, admin create/update product, and stock decrease after order.

Do not modify files.

Show exact request method, URL, required body, cookies/auth needed, and expected result.
```

Expected output:

- Table of smoke test requests.
- Required body and cookie/auth details.
- Expected response or behavior.

## Docs Generation Prompt

Purpose: Create migration documentation for future sessions.

Prompt summary:

```text
Create a new folder: docs.

Inside it, generate:
- BACKEND_MIGRATION.md
- DECISIONS.md
- FRONTEND_MIGRATION.md
- COMPLETED_TASKS.md
- NEXT_STEPS.md
- PROMPTS.md

Use everything completed and discussed in this Codex session.
Each file must summarize the current Burak -> GoalMarket migration state.
```

Expected output:

- A `docs/` folder.
- Six markdown files.
- Current migration state captured in a way future Codex sessions can use.
