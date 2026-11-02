import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { SWRConfig } from "swr";

/** Renders with an isolated SWR cache and no request deduplication or retries. */
export const renderWithProviders = (ui: ReactElement) =>
  render(
    <SWRConfig
      value={{
        dedupingInterval: 0,
        provider: () => new Map(),
        shouldRetryOnError: false,
      }}
    >
      {ui}
    </SWRConfig>
  );
