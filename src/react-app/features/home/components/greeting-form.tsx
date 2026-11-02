import type { SubmitEvent } from "react";
import { useState } from "react";

import { useCreateGreeting } from "~/shared/api/generated/client";
import { sourceUrl } from "~/shared/lib/repository";

import { ResponsePreview } from "./response-preview";

/** Mutation: runs only when triggered, with a typed body, result and error. */
export const GreetingForm = () => {
  const [name, setName] = useState("");
  const { data, error, isMutating, reset, trigger } = useCreateGreeting();

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await trigger({ name });
    } catch {
      // The failure is rendered from `error`.
    }
  };

  return (
    <section aria-labelledby="mutation-heading" className="demo-panel stack">
      <div>
        <div className="demo-panel__heading">
          <h3 id="mutation-heading">Mutation</h3>
          <a
            href={sourceUrl(
              "src/react-app/features/home/components/greeting-form.tsx"
            )}
            rel="noreferrer"
            target="_blank"
          >
            View source
          </a>
        </div>
        <p className="muted">
          <code>useCreateGreeting()</code> posts a JSON body. Submit a blank
          name to see the server’s validation error.
        </p>
      </div>
      <form
        className="greeting-form"
        onSubmit={(event) => {
          void handleSubmit(event);
        }}
      >
        <label htmlFor="greeting-name">Your name</label>
        <div className="greeting-form__row">
          <input
            autoComplete="off"
            id="greeting-name"
            name="name"
            onChange={(event) => {
              setName(event.target.value);
              if (error) {
                reset();
              }
            }}
            placeholder="Ada"
            value={name}
          />
          <button disabled={isMutating} type="submit">
            Greet me
          </button>
        </div>
      </form>
      {error ? (
        <p className="demo-panel__error" role="alert">
          {error.message}
        </p>
      ) : (
        data && <output className="demo-panel__result">{data.message}</output>
      )}
      <ResponsePreview
        data={data}
        error={error}
        isLoading={isMutating}
        request="POST /api/greeting"
      />
    </section>
  );
};
