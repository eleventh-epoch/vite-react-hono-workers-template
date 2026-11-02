import { Hono } from "hono";
import { describeRoute, resolver } from "hono-openapi";

import {
  createGreetingBodySchema,
  greetingMessageSchema,
  greetingQuerySchema,
  greetingSchema,
} from "#worker/features/greeting/schemas";
import { errorResponse } from "#worker/shared/errors";
import { validate } from "#worker/shared/validation";
import type { AppEnv } from "#worker/types";

export const greetingRoutes = new Hono<AppEnv>()
  .get(
    "/",
    describeRoute({
      operationId: "getGreeting",
      responses: {
        200: {
          content: {
            "application/json": { schema: resolver(greetingSchema) },
          },
          description: "The requested or configured name",
        },
        400: errorResponse("Invalid request inputs"),
        500: errorResponse("Unexpected server error"),
      },
      summary: "Get the greeting name",
      tags: ["greeting"],
    }),
    validate("query", greetingQuerySchema),
    (c) => {
      const query = c.req.valid("query");
      return c.json(
        greetingSchema.parse({ name: query.name ?? c.env.DEFAULT_NAME }),
        200
      );
    }
  )
  .post(
    "/",
    describeRoute({
      operationId: "createGreeting",
      responses: {
        200: {
          content: {
            "application/json": { schema: resolver(greetingMessageSchema) },
          },
          description: "A greeting for the submitted name",
        },
        400: errorResponse("Invalid request inputs"),
        500: errorResponse("Unexpected server error"),
      },
      summary: "Greet a name",
      tags: ["greeting"],
    }),
    validate("json", createGreetingBodySchema),
    (c) => {
      const body = c.req.valid("json");
      return c.json(
        greetingMessageSchema.parse({ message: `Hello, ${body.name}!` }),
        200
      );
    }
  );
