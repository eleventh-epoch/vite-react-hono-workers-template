import type { ReactNode } from "react";
import type { SWRConfiguration } from "swr";
import { SWRConfig } from "swr";

import { ApiError } from "~/shared/api/request";

const maxRetries = 3;

export const swrConfig: SWRConfiguration = {
  // Client errors will not change on retry; back off on network and 5xx errors.
  onErrorRetry: (error, _key, _config, revalidate, { retryCount }) => {
    if (error instanceof ApiError && error.status < 500) {
      return;
    }
    if (retryCount >= maxRetries) {
      return;
    }
    setTimeout(
      () => {
        void revalidate({ retryCount });
      },
      1000 * 2 ** retryCount
    );
  },
};

export const AppProviders = ({ children }: { children: ReactNode }) => (
  <SWRConfig value={swrConfig}>{children}</SWRConfig>
);
