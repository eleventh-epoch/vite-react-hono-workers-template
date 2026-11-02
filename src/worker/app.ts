import { Hono } from "hono";
import { openAPIRouteHandler } from "hono-openapi";
import { requestId } from "hono/request-id";
import { secureHeaders } from "hono/secure-headers";

import { greetingRoutes } from "#worker/features/greeting/routes";
import { openapiOptions } from "#worker/openapi";
import { errorBody, handleError } from "#worker/shared/errors";
import type { AppEnv } from "#worker/types";

export const app = new Hono<AppEnv>();

app.use("/api/*", requestId(), secureHeaders());

app.route("/api/greeting", greetingRoutes);

app.get("/api/openapi.json", openAPIRouteHandler(app, openapiOptions));

app.onError(handleError);
app.notFound((c) =>
  c.json(errorBody({ code: "NOT_FOUND", message: "Route not found" }), 404)
);
