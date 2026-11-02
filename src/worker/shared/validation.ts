import type { ValidationTargets } from "hono";
import { validator as zValidator } from "hono-openapi";
import type { z } from "zod";

import { AppError } from "#worker/shared/errors";

/**
 * Validates and documents a request input. Failures become a 400
 * `VALIDATION_ERROR` through the shared error handler.
 */
export const validate = <
  Schema extends z.ZodType,
  Target extends keyof ValidationTargets,
>(
  target: Target,
  schema: Schema
) =>
  zValidator(target, schema, (result) => {
    if (!result.success) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        "Invalid request inputs",
        result.error
      );
    }
  });
