# Frontend Migration Notes

## Current Frontend State

The current frontend in this repository is the server-rendered admin panel under `src/views` and `src/public`. It uses:

- EJS templates.
- Bootstrap 4 from the shared header.
- Page-specific CSS.
- Page-specific JavaScript.
- jQuery and axios for admin interactions.

The customer-facing app is expected to use the REST JSON API, but no separate React/frontend app is present in this repository.

## Admin Pages

Current EJS admin pages include:

- `home.ejs`
- `login.ejs`
- `signup.ejs`
- `products.ejs`
- `users.ejs`
- shared `includes/header.ejs`
- shared `includes/footer.ejs`

Current admin routes include:

- `GET /admin`
- `GET /admin/login`
- `POST /admin/login`
- `GET /admin/signup`
- `POST /admin/signup`
- `GET /admin/product/all`
- `POST /admin/product/create`
- `POST /admin/product/:id`
- `GET /admin/user/all`
- `POST /admin/user/edit`

## Migration Progress

Sports-shop concepts are already present in admin product creation and product listing:

- Product collections include jerseys, windbreakers, balls, boots, and other.
- Product size types include clothing alpha, clothing numeric, shoes, ball, and none.
- Product inventory uses `productLeftCount`.
- Product images upload through `productImages`.

Some user-facing text has been updated to GoalMarket/shop language.

## Known Frontend Migration Targets

The frontend still needs a focused migration pass for naming and UX consistency:

- Remove restaurant-era CSS/JS class names such as `dish-container`, `dishes-table`, and `new-dish-txt`.
- Align admin copy and labels around football/futsal shop language.
- Review product category and size defaults for the final product catalog.
- Confirm image upload previews still work after any UI cleanup.
- Validate admin login, create product, update product status, and user status edit flows after backend cookie and CSRF changes.
- Preserve existing backend route contracts unless frontend and backend are migrated together.

## Backend Compatibility Notes For Frontend Work

The frontend should continue to use these existing public API routes:

- `POST /member/signup`
- `POST /member/login`
- `POST /member/logout`
- `GET /member/detail`
- `GET /product/all`
- `GET /product/:id`
- `POST /order/create`

Important behavior to account for:

- Auth uses an `accessToken` cookie that is now `httpOnly`, so frontend code should not rely on reading the cookie directly.
- Credentialed API requests need `credentials: "include"` or equivalent client configuration.
- Production browser origins must be present in `CORS_ORIGINS`.
- Admin unsafe methods require a same-host `Origin` or `Referer`.
- Order creation ignores client item prices; frontend should send product id, quantity, and optional size.

## Suggested Frontend Verification

Before larger visual work, verify:

- Admin login redirects to `/admin/product/all`.
- Admin create product works with multipart image upload.
- Admin product status update works from the products page.
- Public product listing filters by collection and search.
- Product detail loads for `PROCESS` products.
- Order creation succeeds for enough stock and fails for insufficient stock.
- Stock count decreases after order creation.
