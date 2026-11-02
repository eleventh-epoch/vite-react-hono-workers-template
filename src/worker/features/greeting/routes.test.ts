import { describe, expect, it } from "vite-plus/test";

import { app } from "#worker/app";
import { testEnv } from "#worker/test/env";

const postGreeting = async (body: string) =>
  await app.request(
    "/api/greeting",
    {
      body,
      headers: { "Content-Type": "application/json" },
      method: "POST",
    },
    testEnv
  );

describe("GET /api/greeting", () => {
  it("returns the configured name", async () => {
    const response = await app.request("/api/greeting", {}, testEnv);
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toStrictEqual({ name: "Durable" });
  });

  it("returns the validated name", async () => {
    const response = await app.request(
      "/api/greeting?name=%20Hono%20",
      {},
      testEnv
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toStrictEqual({ name: "Hono" });
  });

  it.each(["", "   ", "a".repeat(101)])(
    "rejects an invalid name: %j",
    async (name) => {
      const response = await app.request(
        `/api/greeting?${new URLSearchParams({ name }).toString()}`,
        {},
        testEnv
      );
      expect(response.status).toBe(400);
      await expect(response.json()).resolves.toMatchObject({
        code: "VALIDATION_ERROR",
        details: [{ message: expect.any(String) as unknown }],
        message: "Invalid request inputs",
      });
    }
  );
});

describe("POST /api/greeting", () => {
  it("greets the submitted name", async () => {
    const response = await postGreeting(JSON.stringify({ name: " Ada " }));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toStrictEqual({
      message: "Hello, Ada!",
    });
  });

  it.each([
    ["a missing name", "{}"],
    ["an empty name", JSON.stringify({ name: " " })],
  ])("rejects %s", async (_label, body) => {
    const response = await postGreeting(body);
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      code: "VALIDATION_ERROR",
      message: "Invalid request inputs",
    });
  });
});
