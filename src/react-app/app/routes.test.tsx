import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vite-plus/test";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";

import { AppRoutes } from "./routes";

const renderAt = (path: string) => {
  const location = memoryLocation({ path, record: true });
  render(
    <Router hook={location.hook}>
      <AppRoutes />
    </Router>
  );
  return location;
};

describe(AppRoutes, () => {
  it("shows a fallback with a way home for an unknown page", async () => {
    const user = userEvent.setup();
    const location = renderAt("/missing");
    expect(
      screen.getByRole("heading", { name: "Page not found" })
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole("link", { name: "Back to the home page" })
    );
    expect(location.history.at(-1)).toBe("/");
  });

  it("renders the about page and marks its navigation link", () => {
    renderAt("/about");
    expect(
      screen.getByRole("heading", { level: 1, name: "About this template" })
    ).toBeInTheDocument();
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute(
      "aria-current",
      "page"
    );
    expect(nav).toContainElement(screen.getByRole("link", { name: "Home" }));
    expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute(
      "aria-current"
    );
  });

  it("links to the GitHub repository from every page", () => {
    renderAt("/missing");
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/jainil/vite-react-hono-workers-template"
    );
    expect(
      screen.getByRole("link", { name: "Use this template" })
    ).toHaveAttribute(
      "href",
      "https://github.com/jainil/vite-react-hono-workers-template/generate"
    );
  });
});
