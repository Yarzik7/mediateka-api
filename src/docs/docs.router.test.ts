import type { Express } from "express";
import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { app } from "../app.ts";
import type * as EnvModule from "../config/env.ts";

describe("outside production", () => {
  it("redirects /docs to /docs/", async () => {
    const res = await request(app).get("/docs");

    expect(res.status).toBe(301);
    expect(res.headers["location"]).toBe("/docs/");
  });

  it("serves the Swagger UI page at /docs/", async () => {
    const res = await request(app).get("/docs/");

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/text\/html/);
    expect(res.text).toContain('<div id="swagger-ui">');
  });

  it("points the page at /docs/openapi.yaml", async () => {
    const res = await request(app).get("/docs/swagger-ui-init.js");

    expect(res.status).toBe(200);
    expect(res.text).toContain('"swaggerUrl": "/docs/openapi.yaml"');
  });

  it("serves the OpenAPI description at /docs/openapi.yaml", async () => {
    const res = await request(app).get("/docs/openapi.yaml");

    expect(res.status).toBe(200);
    expect(res.text).toMatch(/^openapi: 3\.1\.0$/m);
  });
});

describe("in production", () => {
  async function loadProductionApp(): Promise<Express> {
    vi.resetModules();
    vi.doMock("../config/env.ts", async (importOriginal) => {
      const actual = await importOriginal<typeof EnvModule>();
      return { env: { ...actual.env, NODE_ENV: "production" } };
    });
    const module = await import("../app.ts");
    return module.app;
  }

  afterEach(() => {
    vi.doUnmock("../config/env.ts");
    vi.resetModules();
  });

  it.each(["/docs", "/docs/", "/docs/openapi.yaml"])(
    "answers %s like an unknown route",
    async (path) => {
      const productionApp = await loadProductionApp();

      const res = await request(productionApp).get(path);

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ message: "Route not found" });
    },
  );
});
