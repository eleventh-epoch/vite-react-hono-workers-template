import { useGetGreeting } from "~/shared/api/generated/client";
import { sourceUrl } from "~/shared/lib/repository";

import { ResponsePreview } from "./response-preview";

/** Cached query: fetched on mount, deduplicated and revalidated by SWR. */
export const GreetingQuery = () => {
  const { data, error, isLoading } = useGetGreeting();
  let summary = "Loading…";
  if (error) {
    summary = "Unavailable";
  } else if (data) {
    summary = data.name;
  }
  return (
    <section aria-labelledby="query-heading" className="demo-panel stack">
      <div>
        <div className="demo-panel__heading">
          <h3 id="query-heading">Query</h3>
          <a
            href={sourceUrl(
              "src/react-app/features/home/components/greeting-query.tsx"
            )}
            rel="noreferrer"
            target="_blank"
          >
            View source
          </a>
        </div>
        <p className="muted">
          <code>useGetGreeting()</code> loads the configured name when the page
          opens.
        </p>
      </div>
      <p className="demo-panel__result">
        Default name: <strong>{summary}</strong>
      </p>
      {error ? (
        <p className="demo-panel__error" role="alert">
          Could not load the name: {error.message}
        </p>
      ) : null}
      <ResponsePreview
        data={data}
        error={error}
        isLoading={isLoading}
        request="GET /api/greeting"
      />
    </section>
  );
};
