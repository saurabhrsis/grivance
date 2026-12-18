import express from "express";
import helmet from "helmet";
import cors from "cors";
import hpp from "hpp";
import compression from "compression";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";
import { env } from "./config/env.js";
import router from "./routes/index.js";
import { openApiSpec } from "./docs/openapi.js";
import { sanitizeNoSql, globalLimiter } from "./middleware/security.js";
import { notFound, errorHandler } from "./middleware/validate.js";

const app = express();

/* ------------------------------- security ------------------------------- */
app.set("trust proxy", 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

const allowlist = env.CORS_ORIGINS;
app.use(
  cors({
    origin(origin, cb) {
      // "*" (legacy default) allows any origin; otherwise enforce the allowlist
      if (!origin || allowlist.includes("*") || allowlist.includes(origin)) return cb(null, true);
      return cb(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Origin", "X-Requested-With", "Content-Type", "Accept", "Authorization"],
  })
);

app.use(hpp());
app.use(compression());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
// Express 5 leaves req.body undefined on GET/empty-body requests; the legacy
// controllers read req.body freely, so default it to an empty object.
app.use((req, _res, next) => {
  req.body ??= {};
  next();
});
app.use(cookieParser());
app.use(globalLimiter);
app.use(sanitizeNoSql);

/* ------------------------------ app routes ------------------------------ */
app.get("/", (_req, res) => res.json("Nagpur Grievance Prototype API · sample only"));

// Swagger/OpenAPI documentation
app.get("/api-docs.json", (_req, res) => res.json(openApiSpec));
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(openApiSpec, {
    customSiteTitle: "Nagpur Grievance Prototype API · sample only",
    swaggerOptions: { persistAuthorization: true, docExpansion: "list", tagsSorter: "alpha" },
  })
);

app.use("/", router);

/* ------------------------------ error paths ----------------------------- */
app.use(notFound);
app.use(errorHandler);

export default app;
