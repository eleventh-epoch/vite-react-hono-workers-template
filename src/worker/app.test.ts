import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { requestId } from "hono/request-id";
import { describe, expect, it, vi } from "vite-plus/test";

import { app } from "#worker/app";
import { AppError, handleError } from "#worker/shared/errors";
import { testEnv } from "#worker/test/env";
import type { AppEnv } from "#worker/types";

const failingApp = (error: unknown) =>
  new Hono<AppEnv>()
    .use(requestId({ generator: () => "test-request-id" }))
    .onError(handleError)
    .get("/", () => {
      throw error;
    });

describe("API", () => {
  it("serves the typed OpenAPI contract", async () => {
    const response = await app.request("/api/openapi.json", {}, testEnv);
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      components: {
        schemas: {
          ApiError: { required: ["code", "message"], type: "object" },
          Greeting: {
            properties: { name: { type: "string" } },
            required: ["name"],
            type: "object",
          },
        },
      },
      paths: {
        "/api/greeting": {
          get: {
            operationId: "getGreeting",
            parameters: [
              {
                in: "query",
                name: "name",
                schema: { maxLength: 100, minLength: 1, type: "string" },
              },
            ],
            responses: {
              "200": {
                content: {
                  "application/json": {
                    schema: { $ref: "#/components/schemas/Greeting" },
                  },
                },
              },
              "400": {
                content: {
                  "application/json": {
                    schema: { $ref: "#/components/schemas/ApiError" },
                  },
                },
              },
            },
          },
          post: {
            operationId: "createGreeting",
            requestBody: {
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/CreateGreetingBody" },
                },
              },
            },
          },
        },
      },
    });
  });

  it("returns 404 for unknown routes", async () => {
    const response = await app.request("/api/missing", {}, testEnv);
    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toStrictEqual({
      code: "NOT_FOUND",
      message: "Route not found",
    });
  });

  it("adds request IDs and security headers to API responses", async () => {
    const response = await app.request("/api/greeting", {}, testEnv);
    expect(response.headers.get("X-Request-Id")).toMatch(/\S+/u);
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
  });
});

describe("centralized exceptions", () => {
  it("hides unexpected exception details and logs the cause", async () => {
    const log = vi.spyOn(console, "error").mockReturnValue();
    const response = await failingApp(
      new Error("secret database credentials")
    ).request("/");
    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toStrictEqual({
      code: "INTERNAL_SERVER_ERROR",
      message: "Internal server error",
    });
    expect(log).toHaveBeenCalledWith(
      expect.objectContaining({
        error: expect.objectContaining({
          message: "secret database credentials",
        }) as unknown,
        event: "unhandled_error",
        method: "GET",
        path: "/",
        requestId: "test-request-id",
      })
    );
  });

  it("returns deliberate application errors as thrown", async () => {
    const response = await failingApp(
      new AppError(409, "NAME_TAKEN", "That name is taken", { name: "Ada" })
    ).request("/");
    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toStrictEqual({
      code: "NAME_TAKEN",
      details: { name: "Ada" },
      message: "That name is taken",
    });
  });

  it("preserves HTTP status and headers with a status-specific code", async () => {
    const response = await failingApp(
      new HTTPException(429, {
        message: "Try later",
        res: new Response(null, {
          headers: { "Retry-After": "60" },
          status: 429,
        }),
      })
    ).request("/");
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("60");
    await expect(response.json()).resolves.toStrictEqual({
      code: "TOO_MANY_REQUESTS",
      message: "Try later",
    });
  });

  it("falls back to a generic code for unmapped client errors", async () => {
    const response = await failingApp(
      new HTTPException(418, { message: "Teapot" })
    ).request("/");
    expect(response.status).toBe(418);
    await expect(response.json()).resolves.toStrictEqual({
      code: "HTTP_ERROR",
      message: "Teapot",
    });
  });
});
