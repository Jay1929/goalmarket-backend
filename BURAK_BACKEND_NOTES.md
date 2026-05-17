# Burak Backend Notes

Source reviewed: `/Users/jay/Desktop/Burak`

## Project Type

- TypeScript Node.js backend.
- Main framework: Express 4.
- Database: MongoDB through Mongoose.
- Rendering: EJS for admin/server-rendered pages.
- API style: JSON REST endpoints for the customer-facing app.
- Runtime scripts:
  - `npm start`: runs `ts-node src/server.ts`
  - `npm run start:dev`: runs server with `nodemon`
  - `npm run build`: compiles TypeScript to `dist`
  - `npm run train`: runs `src/train.ts`, which is practice/task code, not core backend logic.

## High-Level Architecture

The backend uses a layered structure:

- `src/server.ts`: loads environment variables, connects to MongoDB, then starts Express.
- `src/app.ts`: builds the Express app, middleware, sessions, static files, views, and routers.
- `src/router.ts`: public/customer API routes.
- `src/router-admin.ts`: admin panel routes rendered with EJS.
- `src/controllers`: request/response layer.
- `src/models`: service/business logic layer. These files are named `*.service.ts` even though they live in `models`.
- `src/schema`: Mongoose schema/model definitions.
- `src/libs`: shared config, errors, enums, request types, upload utility.
- `src/views`: EJS admin pages.
- `src/public`: CSS/JS/images for EJS admin UI.
- `uploads`: stored uploaded member/product images.

## Main Frameworks and Libraries

- `express`: HTTP server and routing.
- `mongoose`: MongoDB ODM.
- `mongodb`: MongoDB driver dependency.
- `ejs`: server-side templates for admin UI.
- `express-session`: admin session auth.
- `connect-mongodb-session`: stores sessions in MongoDB.
- `jsonwebtoken`: JWT creation/verification for public API auth.
- `bcryptjs`: password hashing and verification.
- `multer`: file uploads.
- `uuid`: random uploaded file names.
- `cors`, `cookie-parser`, `morgan`, `dotenv`, `moment`.

## Authentication Design

There are two authentication flows:

- Public API/member auth:
  - Routes live under `/member`.
  - Login/signup return JSON.
  - JWT is stored in an `accessToken` cookie.
  - Middleware:
    - `memberController.verifyAuth`: requires a valid token.
    - `memberController.retrieveAuth`: tries to load member but allows anonymous access.

- Admin/restaurant auth:
  - Routes live under `/admin`.
  - Login/signup render or redirect EJS pages.
  - Auth state is stored in an Express session backed by MongoDB.
  - `restaurantController.verifyRestaurant` allows only session members with `MemberType.RESTAURANT`.

## Domain Modules

### Member

Files:

- `src/controllers/member.controller.ts`
- `src/controllers/restaurant.controller.ts`
- `src/models/Member.service.ts`
- `src/schema/Member.model.ts`

Responsibilities:

- Public signup/login/logout.
- Member profile detail and update.
- Restaurant/admin signup/login/logout.
- Admin user list and user status edit.
- Top users by points.

Key enum values:

- `MemberType`: `USER`, `RESTAURANT`
- `MemberStatus`: `ACTIVE`, `BLOCK`, `DELETE`

### Product

Files:

- `src/controllers/product.controllers.ts`
- `src/models/Product.service.ts`
- `src/schema/Product.model.ts`

Responsibilities:

- Public product listing and product detail.
- Admin product list, create, update.
- Product views are counted once per member/product through `ViewService`.
- Product images are uploaded under `uploads/products`.

Key enum values:

- `ProductCollection`: `DISH`, `SALAD`, `DESSERT`, `DRINK`, `OTHER`
- `ProductStatus`: `PAUSE`, `PROCESS`, `DELETE`, `ACTIVE`
- `ProductSize`: `SMALL`, `NORMAL`, `LARGE`, `SET`
- `ProductVolume`: numeric drink volume values.

### Order

Files:

- `src/controllers/order.controller.ts`
- `src/models/Order.service.ts`
- `src/schema/Order.model.ts`
- `src/schema/OrderItem.model.ts`

Responsibilities:

- Create order from order item list.
- Calculate total and delivery fee.
- Store order and order items separately.
- Fetch member orders with aggregation lookups for items and product data.
- Update order status.
- Adds one member point when order status changes to `PROCESS`.

Key enum values:

- `OrderStatus`: `PAUSE`, `PROCESS`, `FINISH`, `DELETE`

### View

Files:

- `src/models/View.service.ts`
- `src/schema/View.model.ts`

Responsibilities:

- Track member views of products.
- Prevent repeated view-count increments for the same member/product pair.

## Routes Snapshot

Public/customer API in `src/router.ts`:

- `GET /member/restaurant`
- `POST /member/login`
- `POST /member/signup`
- `POST /member/logout`
- `GET /member/detail`
- `POST /member/update`
- `GET /member/top-users`
- `GET /product/all`
- `GET /product/:id`
- `POST /order/create`
- `GET /order/all`
- `POST /order/update`

Admin/EJS routes in `src/router-admin.ts`:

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

## Data Models

### Member

- `memberType`
- `memberStatus`
- `memberNick`
- `memberPhone`
- `memberPassword`
- `memberAdress`
- `memberDesc`
- `memberImage`
- `memberPoints`
- timestamps

Notes:

- `memberNick` and `memberPhone` are unique sparse indexes.
- `memberPassword` has `select: false`.
- Field name is currently spelled `memberAdress`; preserve this unless doing a coordinated schema/API migration.

### Product

- `productStatus`
- `productCollection`
- `productName`
- `productPrice`
- `productLeftCount`
- `productSize`
- `productVolume`
- `productDesc`
- `productImages`
- `productViews`
- timestamps

Notes:

- Unique index on `{ productName, productSize }`.

### Order

- `orderTotal`
- `orderDelivery`
- `orderStatus`
- `memberId`
- timestamps

### OrderItem

- `itemQuantity`
- `itemPrice`
- `orderId`
- `productId`
- timestamps
- collection name forced to `orderItems`.

### View

- `viewGroup`
- `memberId`
- `viewRefId`
- timestamps

## Rename/Modification Watchpoints

- Project name appears in `package.json`, admin page title, and Mongo database URL.
- Domain naming is restaurant/food-oriented throughout routes, enums, view text, CSS classes, and controller names.
- Renaming business domain safely may involve:
  - `MemberType.RESTAURANT`
  - `restaurant.controller.ts`
  - `/member/restaurant`
  - `/admin` page labels
  - product collections such as `DISH`, `SALAD`, `DESSERT`, `DRINK`
  - EJS view text and public JS logic.
- Avoid changing Mongo schema field names unless the existing database will be migrated too.
- Uploaded file paths are stored in database records, so changes to `uploads` paths need care.
- Public API auth uses cookies with `httpOnly: false`; consider tightening this later if security hardening is in scope.
- The `.env` file contains secrets and should not be shared. Rotate secrets before publishing or cloning to a public place.

## Current Code Quality Notes

- Architecture is understandable and follows a controller-service-schema pattern.
- There are no real tests configured; `npm test` intentionally exits with an error.
- Error handling is centralized through `libs/Error.ts`, but controllers repeat similar catch blocks.
- Some naming typos exist and may be kept for compatibility:
  - `getRestauant`
  - `memberAdress`
  - `orderDelicery` in TypeScript interface
  - `INTERNAL_SERVICE_ERROR`
- `src/train.ts` is unrelated practice code and can be ignored during backend changes unless asked otherwise.
