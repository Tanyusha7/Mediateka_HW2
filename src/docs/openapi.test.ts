import { readFileSync } from "node:fs";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { apiRouters, app } from "../app.ts";
import { OPENAPI_FILE } from "./docs.router.ts";

const HTTP_METHODS = new Set([
  "get",
  "put",
  "post",
  "delete",
  "options",
  "head",
  "patch",
  "trace",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// "get /media/{id}" for every route the app serves under its API routers.
function routesInCode(): string[] {
  const routes = new Set<string>();
  for (const [prefix, router] of apiRouters) {
    for (const layer of router.stack) {
      if (layer.route === undefined) {
        continue;
      }
      const path =
        `${prefix}${layer.route.path === "/" ? "" : layer.route.path}`.replaceAll(
          /:(\w+)/g,
          "{$1}",
        );
      for (const handler of layer.route.stack) {
        routes.add(`${handler.method} ${path}`);
      }
    }
  }
  return [...routes].sort();
}

// "get /media/{id}" for every operation in docs/openapi.yaml.
function routesInDocs(): string[] {
  const document: unknown = parse(readFileSync(OPENAPI_FILE, "utf8"));
  if (!isRecord(document) || !isRecord(document["paths"])) {
    throw new Error("docs/openapi.yaml has no paths");
  }
  const routes: string[] = [];
  for (const [path, item] of Object.entries(document["paths"])) {
    if (!isRecord(item)) {
      continue;
    }
    for (const method of Object.keys(item)) {
      if (HTTP_METHODS.has(method)) {
        routes.push(`${method} ${path}`);
      }
    }
  }
  return routes.sort();
}

describe("docs/openapi.yaml", () => {
  it("describes exactly the routes the API serves", () => {
    expect(routesInDocs()).toEqual(routesInCode());
  });
});

describe("GET /docs", () => {
  it("redirects to the page with a trailing slash", async () => {
    const res = await request(app).get("/docs");

    expect(res.status).toBe(301);
    expect(res.headers["location"]).toBe("/docs/");
  });

  it("shows the Swagger UI page without a session", async () => {
    const res = await request(app).get("/docs/");

    expect(res.status).toBe(200);
    expect(res.type).toBe("text/html");
    expect(res.text).toContain('<div id="swagger-ui">');
  });

  it("loads scripts and styles only from the API itself", async () => {
    const page = await request(app).get("/docs/");
    const init = await request(app).get("/docs/swagger-ui-init.js");

    const urls = [...page.text.matchAll(/(?:src|href)=["']([^"']+)["']/g)].map(
      (match) => match[1],
    );
    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) {
      expect(url).toMatch(/^\.\//);
    }
    expect(init.status).toBe(200);
    expect(init.text).toContain('"url": "/docs/openapi.yaml"');
    expect(init.text).toContain('"validatorUrl": null');
    expect(init.text).not.toMatch(/https?:\/\//);
  });
});

describe("GET /docs/openapi.yaml", () => {
  it("returns the raw description without a session", async () => {
    const res = await request(app).get("/docs/openapi.yaml");

    expect(res.status).toBe(200);
    expect(res.text).toBe(readFileSync(OPENAPI_FILE, "utf8"));
  });
});

describe("unknown address under /docs", () => {
  it.each(["/docs/anything", "/docs/index.html", "/docs/package.json"])(
    "answers the usual 404 for %s",
    async (path) => {
      const res = await request(app).get(path);

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ message: "Route not found" });
    },
  );
});
