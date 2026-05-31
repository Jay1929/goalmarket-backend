# Backend Migration: Burak to GoalMarket

## Original Project Summary

Burak started as a restaurant-oriented TypeScript backend. It used Express 4, MongoDB through Mongoose, EJS for the admin panel, and REST JSON endpoints for the customer-facing app. The original domain centered on restaurants, restaurant admins, food products, dish-style product categories, orders, uploaded images, member accounts, and product view tracking.

The original architecture was:

```text
router -> controller -> service -> schema
```

The backend used two auth paths:

- Public member API auth with JWT in an `accessToken` cookie.
- Admin restaurant auth with Express sessions stored in MongoDB.

## New Project Summary

GoalMarket is now a football/futsal sports shop backend. It keeps the same Express, TypeScript, MongoDB/Mongoose, EJS admin, and REST API foundation, but the domain has shifted from restaurant/food to shop/products.

Current domain modules include:

- Members and shop/admin accounts.
- Sports-shop products.
- Product categories such as jerseys, windbreakers, balls, boots, and other.
- Product size types for clothing, shoes, balls, and no-size products.
- Orders and order items.
- Product views.
- Mongo-backed admin sessions.

## Backend Migration Goal

The migration goal is to preserve the working backend architecture while converting business meaning from a restaurant platform into a football/futsal ecommerce shop. The backend should remain compatible with existing route shapes and database field names unless a coordinated migration is planned.

The current source of truth is `src/`, not `dist`.

## Naming Changes

Completed or current naming changes:

- Project/package description now identifies GoalMarket as a football/futsal shop backend.
- `MemberType.RESTAURANT` has been replaced by `MemberType.SHOP`.
- `/member/restaurant` has become `/member/shop`.
- `restaurant.controller.ts` has become `shop.controller.ts`.
- Restaurant/admin concepts now read as shop/admin concepts in backend routes and controller names.
- Food collections have been replaced by sports-shop collections:
  - `JERSEYS`
  - `WINDBREAKERS`
  - `BALLS`
  - `BOOTS`
  - `OTHER`

Known naming leftovers:

- Some admin frontend class names still use restaurant-era words such as `dish-container`, `dishes-table`, and `new-dish-txt`.
- The public/member field `memberAdress` remains misspelled and must be preserved for compatibility.
- Some historical notes still mention restaurant names and should be treated as migration context, not current code truth.

## Module Changes

The project still follows the same module layout:

- `src/server.ts`: loads environment variables, connects MongoDB, starts Express.
- `src/app.ts`: configures middleware, CORS, cookies, sessions, static files, EJS, and routers.
- `src/router.ts`: public REST API routes.
- `src/router-admin.ts`: admin/EJS routes.
- `src/controllers`: request/response logic.
- `src/models`: service/business logic layer.
- `src/schema`: Mongoose schema definitions.
- `src/libs`: shared errors, enums, config, types, and upload helper.
- `src/views`: EJS admin pages.
- `src/public`: admin CSS, JS, and images.

Important backend hardening completed during this session:

- Order creation now loads products from MongoDB.
- Order totals are computed from DB product prices, not client `itemPrice`.
- Product status, existence, quantity, and stock are validated before order creation.
- Stock is decremented with conditional updates inside a MongoDB transaction.
- JWT payloads are minimal.
- Protected public routes reload the current active member from MongoDB.
- Auth cookies are `httpOnly`, `sameSite: "lax"`, and `secure` in production.
- CORS uses local development support plus `CORS_ORIGINS` allowlisting.
- Admin unsafe methods have backend-only origin/referer CSRF protection.
- Member update endpoints now use explicit field allowlists.
- Admin login requires an active `SHOP` account.

## GraphQL Changes

GraphQL is not present in the current project. The migration is REST API plus EJS admin only.

No GraphQL schema, resolvers, mutations, or GraphQL-specific transport layer were found or changed. Any future GraphQL migration would be a new capability, not a continuation of an existing GraphQL layer.

## MongoDB Collection And Schema Changes

Collections and schemas currently represented in source:

- `members`
  - `memberType`: now `USER` or `SHOP`.
  - `memberStatus`: `ACTIVE`, `BLOCK`, `DELETE`.
  - Existing fields include `memberNick`, `memberPhone`, `memberPassword`, `memberAdress`, `memberDesc`, `memberImage`, and `memberPoints`.
- `products`
  - Shop product fields include `productStatus`, `productCollection`, `productName`, `productPrice`, `productLeftCount`, `productSizeType`, `productSizes`, `productDesc`, `productImages`, and `productViews`.
  - Product collections are sports-shop oriented.
  - Inventory is represented by `productLeftCount`.
- `orders`
  - Stores order total, delivery fee, order status, and member id.
- `orderItems`
  - Stores item quantity, server-computed item price, optional item size, order id, and product id.
- `views`
  - Tracks member views of products.
- `sessions`
  - Stores admin Express sessions through `connect-mongodb-session`.

Schema compatibility notes:

- `memberAdress` is intentionally preserved.
- `orderDelivery` is intentionally preserved.
- Uploaded file paths are stored and should not be casually renamed.
- Existing database field names should not be renamed without a migration.

## Compatibility Notes

The migration currently preserves public REST route shapes:

- `POST /member/signup`
- `POST /member/login`
- `POST /member/logout`
- `GET /member/detail`
- `POST /member/update`
- `GET /member/shop`
- `GET /member/top-users`
- `GET /product/all`
- `GET /product/:id`
- `POST /order/create`
- `GET /order/all`
- `POST /order/update`

Admin routes remain under `/admin` and use EJS/session auth:

- `GET /admin`
- `GET /admin/login`
- `POST /admin/login`
- `GET /admin/signup`
- `POST /admin/signup`
- `GET /admin/check-me`
- `GET /admin/logout`
- `GET /admin/product/all`
- `POST /admin/product/create`
- `POST /admin/product/:id`
- `GET /admin/user/all`
- `POST /admin/user/edit`

The backend intentionally did not rename public API fields during security hardening. Frontend compatibility should be validated before any future route, cookie, field, or enum changes.
