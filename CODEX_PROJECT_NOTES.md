# Codex Project Notes

Use this as the working memory for future changes in this project.

## Project Location

- Actual project path: `/Users/jay/Desktop/Modification 1`
- The earlier `/Users/jay/Documents/Modification 1` path was not the active project folder.

## Project Type

- GoalMarket football/futsal shop backend.
- TypeScript Node.js app.
- Express 4 server.
- MongoDB through Mongoose.
- EJS admin panel.
- JSON REST API for the public/customer-facing app.
- Uploaded files live under `uploads`.
- `dist` is compiled output; source of truth is `src`.

## Main Structure

- `src/server.ts`: loads `.env`, connects MongoDB, starts Express.
- `src/app.ts`: configures middleware, sessions, static assets, EJS, and routers.
- `src/router.ts`: public/customer API routes.
- `src/router-admin.ts`: admin/shop EJS routes.
- `src/controllers`: Express request/response layer.
- `src/models`: service/business logic layer; files are named `*.service.ts`.
- `src/schema`: Mongoose schema/model definitions.
- `src/libs`: shared config, errors, enums, types, and upload helper.
- `src/views`: EJS admin views.
- `src/public`: admin CSS, JS, and images.

## Architecture Pattern

Keep the existing layered flow:

```text
router -> controller -> service -> schema
```

Controller conventions:

- Controllers are plain objects typed as `T`.
- Instantiate services near the top of each controller file.
- Log handler entry with `console.log`.
- Use `try/catch` around handlers.
- If `err instanceof Errors`, respond with `err.code` and `err`.
- Otherwise respond with `Errors.standard`.
- Public API handlers return JSON.
- Admin handlers usually render EJS, redirect, or send script-alert HTML.

Service conventions:

- Services are classes.
- Constructors assign Mongoose models to `private readonly` fields.
- Use `.exec()` for Mongoose queries where consistent with local style.
- Convert string IDs with `shapeIntoMongooseObjectId`.
- Throw domain errors using `Errors`, `HttpCode`, and `Message`.

Schema conventions:

- Mongoose schemas are in `src/schema`.
- Timestamps are enabled with `{ timestamps: true }`.
- Preserve existing database field names unless doing an explicit migration.
- Important typo to preserve: `memberAdress`.

## Auth Patterns

Public/member API auth:

- JWT stored in `accessToken` cookie.
- `memberController.verifyAuth` requires auth.
- `memberController.retrieveAuth` tries auth but allows anonymous access.
- Auth token duration comes from `AUTH_TIMER`.

Admin/shop auth:

- Express sessions backed by MongoDB session store.
- `shopController.verifyShop` allows only session members with `MemberType.SHOP`.
- Admin routes live under `/admin`.

## Domain Values

Member:

- `MemberType`: `USER`, `SHOP`
- `MemberStatus`: `ACTIVE`, `BLOCK`, `DELETE`

Product:

- `ProductCollection`: `JERSEYS`, `WINDBREAKERS`, `BALLS`, `BOOTS`, `OTHER`
- `ProductSizeType`: `NONE`, `CLOTHING_ALPHA`, `CLOTHING_NUMERIC`, `SHOES`, `BALL`
- `ProductStatus`: `PAUSE`, `PROCESS`, `DELETE`, `ACTIVE`

Order:

- `OrderStatus`: `PAUSE`, `PROCESS`, `FINISH`, `DELETE`

View:

- `ViewGroup`: `PRODUCT`

## Admin UI Patterns

- Views include `src/views/includes/header.ejs` and `footer.ejs`.
- Bootstrap 4 is loaded in the header.
- Custom CSS is per page under `src/public/css`.
- Page JS is per page under `src/public/js`.
- Existing admin scripts use jQuery and axios.
- File upload previews use `FileReader`.
- Product admin form posts to `/admin/product/create` with `multipart/form-data`.
- Product images use `makeUploader("products").array("productImages", 5)`.
- Member images use `makeUploader("members").single("memberImage")`.

## Current Important Watchpoints

- The project has already been renamed/modified from a restaurant backend into GoalMarket/shop/products.
- `BURAK_BACKEND_NOTES.md` is useful historical context but contains old restaurant names, so do not treat it as fully current.
- Do not edit `dist` as the source; run `npm run build` after TypeScript source changes when compiled output matters.
- `npm test` is a placeholder and intentionally fails.
- `users.js` currently appears to contain a typo: `respone.data` instead of `response.data`.
- Uploaded file paths are stored in database records, so upload path changes need care.
- `.env` contains secrets and should not be exposed.
