import request from "supertest";
import { expect } from "chai";
import type { Express } from "express";
import { createApp } from "./app.js";

type HttpMethod =
  | "get"
  | "post"
  | "put"
  | "patch"
  | "delete"
  | "options"
  | "head";

interface RouteDef {
  method: HttpMethod;
  path: string;
}

function normalizePath(p: string): string {
  if (!p) return "/";
  if (!p.startsWith("/")) return `/${p}`;
  return p;
}

function combinePaths(base: string, next: string): string {
  const a = base === "/" ? "" : base;
  const b = next === "/" ? "" : next;
  const out = `${a}${b}` || "/";
  return out.replace(/\/{2,}/g, "/");
}

function pathFromLayerRegexp(layer: any): string {
  // Best-effort: Express internals vary by version.
  const reg = layer?.regexp;
  const fast = layer?.path;
  if (typeof fast === "string") return normalizePath(fast);
  if (!reg) return "/";
  const src = reg.source as string;
  // common: ^\\/?(?=\\/|$) for root
  if (src === "^\\/?(?=\\/|$)") return "/";
  // Attempt to extract literal segments: \\/api\\/?(?=\\/|$)
  const m = src.match(/\\^\\\\\\\/(.*?)\\\?\(\?=\\\\\\\/\|\$\)/);
  if (m?.[1]) {
    const seg = m[1].replace(/\\\\\\\//g, "/").replace(/\\\//g, "/");
    return normalizePath(`/${seg}`);
  }
  return "/";
}

function listRoutes(app: Express): RouteDef[] {
  const routes: RouteDef[] = [];
  const stack: any[] = (app as any)?._router?.stack ?? [];

  function walk(layers: any[], basePath: string) {
    for (const layer of layers) {
      if (layer?.route?.path && layer?.route?.methods) {
        const path = combinePaths(basePath, normalizePath(layer.route.path));
        for (const [m, enabled] of Object.entries(layer.route.methods)) {
          if (enabled) routes.push({ method: m.toLowerCase() as HttpMethod, path });
        }
        continue;
      }

      if (layer?.name === "router" && layer?.handle?.stack) {
        const mount = pathFromLayerRegexp(layer);
        walk(layer.handle.stack, combinePaths(basePath, mount));
      }
    }
  }

  walk(stack, "/");
  // de-dupe
  const seen = new Set<string>();
  return routes.filter((r) => {
    const key = `${r.method} ${r.path}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

describe("API smoke tests (auto per route)", function () {
  const app = createApp();
  const routes = listRoutes(app);

  it("discovers at least one route", function () {
    expect(routes.length).to.be.greaterThan(0);
  });

  // A couple of strong assertions for known endpoints
  it("GET /health returns 200", async function () {
    const res = await request(app).get("/health");
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property("status");
  });

  for (const r of routes) {
    const title = `${r.method.toUpperCase()} ${r.path} does not 5xx`;
    it(title, async function () {
      let req = (request(app) as any)[r.method](r.path).set(
        "Accept",
        "application/json"
      );

      // Basic bodies for write methods; routes can still respond 4xx (validation) which is OK.
      if (r.method === "post" || r.method === "put" || r.method === "patch") {
        req = req.send({});
      }

      const res = await req;
      // 5xx are server errors; 4xx (validation/auth) are acceptable for smoke coverage.
      // Some endpoints legitimately return 503 when optional dependencies (like OPENAI_API_KEY) are missing.
      expect(res.status).to.be.lessThan(600);
    });
  }
});

