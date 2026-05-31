import cors from "cors";
import express from 'express';
import path from 'path';
import router from "./router";
import routerAdmin from "./router-admin";
import morgan from 'morgan';
import cookieParser from "cookie-parser";
import { MORGAN_FORMAT } from './libs/config';
import { NextFunction, Request, Response } from "express";

import session from "express-session";
import ConnectMongoDB from 'connect-mongodb-session';
import { T } from './libs/types/common';

const MongoDBStore = ConnectMongoDB(session);
const store = new MongoDBStore ({
    uri: String(process.env.MONGO_URL),
    collection: "sessions",
});
const isProduction = process.env.NODE_ENV === "production";
const allowedCorsOrigins = new Set(
  (process.env.CORS_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
);
const localOriginPattern = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const isAllowedOrigin = (origin: string) => {
  return allowedCorsOrigins.has(origin) || localOriginPattern.test(origin);
};

const adminCsrfGuard = (req: Request, res: Response, next: NextFunction) => {
  const unsafeMethods = new Set(["POST", "PUT", "PATCH", "DELETE"]);
  if (!unsafeMethods.has(req.method)) return next();

  const source = req.get("origin") ?? req.get("referer");
  if (!source) return res.status(403).send("Forbidden");

  const allowedHosts = new Set(
    [req.get("host"), req.get("x-forwarded-host")?.split(",")[0]?.trim()]
      .filter(Boolean)
  );
  if (!allowedHosts.size) return res.status(403).send("Forbidden");

  try {
    const sourceUrl = new URL(source);
    if (allowedHosts.has(sourceUrl.host)) return next();
  } catch (err) {
    return res.status(403).send("Forbidden");
  }

  return res.status(403).send("Forbidden");
};

/** 1- Entrance */
const app = express();
app.use(express.static(path.join(__dirname, "public")));  //Middleware DP - publicni ochiqlash
app.use("/uploads", express.static("./uploads"));
app.use(express.urlencoded({extended: true})); // Middleware DP - Traditional API larni support qilish
app.use(express.json());  //Middleware DP- Rest API larni support qiladi
app.use(
  cors({
    credentials: true, 
    origin: (origin, callback) => {
      if (!origin || isAllowedOrigin(origin)) return callback(null, true);
      return callback(new Error("Not allowed by CORS"));
    },
    })
  );
app.use(cookieParser());
app.use(morgan(MORGAN_FORMAT));  

/** 2-Sessions */
app.use(
  session({
    secret: String(process.env.SESSION_SECRET),
    cookie: {
        maxAge: 1000 * 3600 * 6, // 3hrs
        httpOnly: true,
        sameSite: "lax",
        secure: isProduction,
    },
    store: store, 
    resave: true,   // provides our sessions to last for 3 hrs from when we login
    saveUninitialized: true, 
  })  
);
app.use(function(req, res, next) {
  const sessionInstance = req.session as T;
  res.locals.member = sessionInstance.member;
  next();
})

/** 3- Views */
app.set('views', path.join(__dirname, "views"));
app.set("view engine", "ejs");

/** 4- Routers */  
app.use("/admin", adminCsrfGuard, routerAdmin);    // BSSR: EJS
app.use("/", router);              //SPA: React

export default app;
