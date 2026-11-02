import { describe, expect, it, vi } from "vite-plus/test";

import { ApiError } from "~/shared/api/request";

import { swrConfig } from "./providers";

const retry = (error: unknown, retryCount: number) => {
  const revalidate = vi.fn<() => Promise<boolean>>().mockResolvedValue(true);
  vi.useFakeTimers();
  swrConfig.onErrorRetry?.(
    error,
    "/api/test",
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- The retry policy does not read SWR's internal configuration.
    {} as Parameters<NonNullable<typeof swrConfig.onErrorRetry>>[2],
    revalidate,
    { dedupe: false, retryCount }
  );
  vi.runAllTimers();
  vi.useRealTimers();
  return revalidate;
};

describe("SWR retry policy", () => {
  it("does not retry client errors", () => {
    const error = new ApiError(new Response(null, { status: 404 }), undefined);
    expect(retry(error, 1)).not.toHaveBeenCalled();
  });

  it("retries server and network errors", () => {
    const error = new ApiError(new Response(null, { status: 503 }), undefined);
    expect(retry(error, 1)).toHaveBeenCalledWith({ retryCount: 1 });
    expect(retry(new TypeError("Offline"), 2)).toHaveBeenCalledOnce();
  });

  it("stops after the retry limit", () => {
    expect(retry(new TypeError("Offline"), 3)).not.toHaveBeenCalled();
  });
});
