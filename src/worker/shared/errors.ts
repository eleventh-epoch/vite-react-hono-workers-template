import type { ErrorHandler } from "hono";
import { resolver } from "hono-openapi";
import { HTTPException } from "hono/http-exception";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { z } from "zod";

import { log, serializeError } from "#worker/shared/logger";
import type { AppEnv } from "#worker/types";

export const apiErrorSchema = z
  .object({
    code: z.string(),
    details: z.unknown().optional(),
    message: z.string(),
  })
  .meta({ ref: "ApiError" });

export type ApiErrorBody = z.infer<typeof apiErrorSchema>;

export const errorResponse = (description: string) => ({
  content: { "application/json": { schema: resolver(apiErrorSchema) } },
  description,
});

/** A deliberate, client-safe failure. Throw it from routes or services. */
export class AppError extends Error {
  readonly status: ContentfulStatusCode;
  readonly code: string;
  readonly details?: unknown;

  constructor(
    status: ContentfulStatusCode,
    code: string,
    message: string,
    details?: unknown
  ) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const httpErrorCodes: Partial<Record<number, string>> = {
  400: "BAD_REQUEST",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  405: "METHOD_NOT_ALLOWED",
  409: "CONFLICT",
  413: "PAYLOAD_TOO_LARGE",
  415: "UNSUPPORTED_MEDIA_TYPE",
  422: "UNPROCESSABLE_ENTITY",
  429: "TOO_MANY_REQUESTS",
};

export const errorBody = (body: ApiErrorBody) => apiErrorSchema.parse(body);

export const handleError: ErrorHandler<AppEnv> = (error, c) => {
  if (error instanceof AppError) {
    return c.json(
      errorBody({
        code: error.code,
        details: error.details,
        message: error.message,
      }),
      error.status
    );
  }
  if (error instanceof HTTPException && error.status < 500) {
    const response = error.getResponse();
    return c.json(
      errorBody({
        code: httpErrorCodes[error.status] ?? "HTTP_ERROR",
        message: error.message || response.statusText || "Request failed",
      }),
      { headers: response.headers, status: error.status }
    );
  }
  log("error", "unhandled_error", {
    error: serializeError(error),
    method: c.req.method,
    path: c.req.path,
    requestId: c.get("requestId"),
  });
  return c.json(
    errorBody({
      code: "INTERNAL_SERVER_ERROR",
      message: "Internal server error",
    }),
    500
  );
};
