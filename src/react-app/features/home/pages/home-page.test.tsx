import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";

import { renderWithProviders } from "~/test/render";

import HomePage from "./home-page";

/** Stubs fetch with one handler per `METHOD /path`; other requests fail. */
const respond = (routes: Partial<Record<string, () => Response>>) => {
  // oxlint-disable-next-line typescript/require-await -- fetch must return a promise.
  const fetchMock = vi.fn<typeof fetch>(async (input, init) => {
    const url = input instanceof Request ? input.url : input.toString();
    const key = `${init?.method ?? "GET"} ${url}`;
    const handler = routes[key];
    if (handler === undefined) {
      throw new Error(`Unexpected request: ${key}`);
    }
    return handler();
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

const getGreeting = () => Response.json({ name: "Durable" });

const validationError = () =>
  Response.json(
    { code: "VALIDATION_ERROR", message: "Invalid request inputs" },
    { headers: { "X-Request-Id": "request-1" }, status: 400 }
  );

describe(HomePage, () => {
  it("loads the name from the API on mount and shows the response", async () => {
    respond({ "GET /api/greeting": getGreeting });
    renderWithProviders(<HomePage />);
    const name = await screen.findByText("Durable");
    expect(name).toBeInTheDocument();
    expect(
      screen.getByLabelText("GET /api/greeting response")
    ).toHaveTextContent('"name": "Durable"');
  });

  it("shows query failures", async () => {
    respond({
      "GET /api/greeting": () =>
        Response.json(
          { code: "INTERNAL_SERVER_ERROR", message: "Internal server error" },
          { status: 500 }
        ),
    });
    renderWithProviders(<HomePage />);
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(
      "Could not load the name: Internal server error"
    );
    expect(screen.getByText("HTTP 500")).toBeInTheDocument();
  });

  it("submits a name and shows the greeting", async () => {
    const user = userEvent.setup();
    const fetchMock = respond({
      "GET /api/greeting": getGreeting,
      "POST /api/greeting": () => Response.json({ message: "Hello, Ada!" }),
    });
    renderWithProviders(<HomePage />);
    await user.type(screen.getByLabelText("Your name"), "Ada");
    await user.click(screen.getByRole("button", { name: "Greet me" }));
    const greeting = await screen.findByRole("status");
    expect(greeting).toHaveTextContent("Hello, Ada!");
    expect(
      screen.getByLabelText("POST /api/greeting response")
    ).toHaveTextContent('"message": "Hello, Ada!"');
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/greeting",
      expect.objectContaining({
        body: JSON.stringify({ name: "Ada" }),
        method: "POST",
      })
    );
  });

  it("shows validation errors with the request ID and clears them on edit", async () => {
    const user = userEvent.setup();
    respond({
      "GET /api/greeting": getGreeting,
      "POST /api/greeting": validationError,
    });
    renderWithProviders(<HomePage />);
    await user.click(screen.getByRole("button", { name: "Greet me" }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Invalid request inputs");
    expect(screen.getByText("HTTP 400")).toBeInTheDocument();
    expect(screen.getByText("request-1")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Your name"), "A");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("links each contract step and demo panel to its source", () => {
    respond({ "GET /api/greeting": getGreeting });
    renderWithProviders(<HomePage />);
    const blob =
      "https://github.com/jainil/vite-react-hono-workers-template/blob/main";
    expect(
      screen.getByRole("link", { name: "pnpm run api:generate" })
    ).toHaveAttribute("href", `${blob}/scripts/generate-openapi.ts`);
    const panelSources = screen
      .getAllByRole("link", { name: "View source" })
      .map((link) => link.getAttribute("href"));
    expect(panelSources).toStrictEqual([
      `${blob}/src/react-app/features/home/components/greeting-query.tsx`,
      `${blob}/src/react-app/features/home/components/greeting-form.tsx`,
    ]);
  });
});
