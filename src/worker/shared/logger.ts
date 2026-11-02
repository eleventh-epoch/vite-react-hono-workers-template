type LogLevel = "debug" | "info" | "warn" | "error";

/**
 * Structured logging. Workers Logs indexes the fields of logged objects, so
 * log one object per event instead of interpolated strings.
 */
export const log = (
  level: LogLevel,
  event: string,
  fields: Record<string, unknown> = {}
) => {
  console[level]({ event, level, ...fields });
};

export const serializeError = (error: unknown) =>
  error instanceof Error
    ? { message: error.message, name: error.name, stack: error.stack }
    : { message: String(error) };
