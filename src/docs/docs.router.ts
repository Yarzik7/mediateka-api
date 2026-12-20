import { Router } from "express";
import { fileURLToPath } from "node:url";
import swaggerUi from "swagger-ui-express";

const OPENAPI_FILE = fileURLToPath(
  new URL("../../docs/openapi.yaml", import.meta.url),
);

export const docsRouter = Router();

docsRouter.get("/openapi.yaml", (_req, res) => {
  res.sendFile(OPENAPI_FILE);
});

docsRouter.use(
  "/",
  swaggerUi.serve,
  swaggerUi.setup(null, {
    swaggerUrl: "/docs/openapi.yaml",
    customSiteTitle: "mediateka-api",
  }),
);
