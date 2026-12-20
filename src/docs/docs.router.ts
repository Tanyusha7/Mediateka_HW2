import { Router } from "express";
import { fileURLToPath } from "node:url";
import swaggerUi from "swagger-ui-express";

export const OPENAPI_FILE = fileURLToPath(
  new URL("../../docs/openapi.yaml", import.meta.url),
);

// Only the files the Swagger UI page loads. Any other path under /docs falls
// through to the app's 404.
const SWAGGER_UI_ASSETS = [
  "/swagger-ui.css",
  "/swagger-ui-bundle.js",
  "/swagger-ui-standalone-preset.js",
  "/swagger-ui-init.js",
  "/favicon-32x32.png",
  "/favicon-16x16.png",
];

export const docsRouter = Router();

docsRouter.get("/openapi.yaml", (_req, res) => {
  res.sendFile(OPENAPI_FILE);
});

docsRouter.get(SWAGGER_UI_ASSETS, swaggerUi.serve);

// The page loads its assets by relative URLs, so it needs a trailing slash.
docsRouter.get("/", (req, res, next) => {
  const [path = "", query] = req.originalUrl.split("?", 2);
  if (!path.endsWith("/")) {
    res.redirect(301, `${path}/${query === undefined ? "" : `?${query}`}`);
    return;
  }
  next();
});

docsRouter.get(
  "/",
  swaggerUi.setup(null, {
    customSiteTitle: "mediateka-api docs",
    swaggerOptions: {
      url: "/docs/openapi.yaml",
      // "Try it out" sends the session cookie.
      withCredentials: true,
      // The default validator is a public web service.
      validatorUrl: null,
    },
  }),
);
