import { ApiError } from "~/shared/api/request";

interface ResponsePreviewProps {
  data: unknown;
  error: unknown;
  isLoading: boolean;
  request: string;
}

const describe = ({ data, error, isLoading }: ResponsePreviewProps) => {
  if (isLoading) {
    return { body: "Waiting for response…", status: "Pending", tone: "muted" };
  }
  if (error instanceof ApiError) {
    return {
      body: JSON.stringify(error.body, null, 2),
      requestId: error.requestId,
      status: `HTTP ${error.status}`,
      tone: "error",
    };
  }
  if (error instanceof Error) {
    return { body: error.message, status: "Network error", tone: "error" };
  }
  if (data === undefined) {
    return { body: "Nothing sent yet.", status: "Idle", tone: "muted" };
  }
  return {
    body: JSON.stringify(data, null, 2),
    status: "Success",
    tone: "success",
  };
};

/** Shows the raw JSON exchanged with the API, so the contract is visible. */
export const ResponsePreview = (props: ResponsePreviewProps) => {
  const { body, requestId, status, tone } = describe(props);
  return (
    <figure className="response-preview">
      <figcaption className="response-preview__header">
        <code>{props.request}</code>
        <span
          className={`response-preview__status response-preview__status--${tone}`}
        >
          {status}
        </span>
      </figcaption>
      <pre aria-busy={props.isLoading} aria-label={`${props.request} response`}>
        <code>{body}</code>
      </pre>
      {requestId === undefined ? null : (
        <p className="response-preview__meta muted">
          Request ID <code>{requestId}</code>
        </p>
      )}
    </figure>
  );
};
