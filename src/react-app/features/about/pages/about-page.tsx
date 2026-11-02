import { repositoryUrl, sourceUrl, templateUrl } from "~/shared/lib/repository";

import "./about-page.css";

const stack = [
  {
    docs: "https://vite.dev",
    name: "Vite+",
    role: "Build, dev server, lint, format and tests",
  },
  { docs: "https://react.dev", name: "React", role: "UI, routed with Wouter" },
  {
    docs: "https://hono.dev",
    name: "Hono",
    role: "API routing, middleware and OpenAPI",
  },
  {
    docs: "https://zod.dev",
    name: "Zod",
    role: "Request and response schemas",
  },
  {
    docs: "https://orval.dev",
    name: "Orval + SWR",
    role: "Generated, typed data hooks",
  },
  {
    docs: "https://developers.cloudflare.com/workers/",
    name: "Cloudflare Workers",
    role: "Serves the API and static assets",
  },
];

const commands = [
  ["pnpm run dev", "Start local development"],
  ["pnpm run api:generate", "Regenerate the OpenAPI spec and client"],
  ["pnpm run check", "Format check, lint and type check"],
  ["pnpm test", "Unit tests for the app and the Worker"],
  ["pnpm run test:smoke", "Browser test against the production build"],
  ["pnpm run deploy", "Build and deploy to Cloudflare"],
] as const;

const createCommand =
  "gh repo create my-app --template jainil/vite-react-hono-workers-template --private --clone";

const AboutPage = () => (
  <article className="about stack">
    <title>About this template</title>
    <h1>About this template</h1>
    <p className="muted about__lead">
      A React single-page app and a Hono API, deployed together as one
      Cloudflare Worker, with an API contract that keeps both sides typed.
    </p>

    <section aria-labelledby="stack-heading" className="stack">
      <h2 id="stack-heading">Stack</h2>
      <dl className="about__stack">
        {stack.map((item) => (
          <div key={item.name}>
            <dt>
              <a href={item.docs} rel="noreferrer" target="_blank">
                {item.name}
              </a>
            </dt>
            <dd className="muted">{item.role}</dd>
          </div>
        ))}
      </dl>
    </section>

    <section aria-labelledby="commands-heading" className="stack">
      <h2 id="commands-heading">Commands</h2>
      <table className="about__commands">
        <tbody>
          {commands.map(([command, purpose]) => (
            <tr key={command}>
              <td>
                <code>{command}</code>
              </td>
              <td className="muted">{purpose}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>

    <section aria-labelledby="next-heading" className="stack">
      <h2 id="next-heading">Making it yours</h2>
      <p>
        Start a repository from the template on GitHub, or with the GitHub CLI:
      </p>
      <pre>
        <code>{createCommand}</code>
      </pre>
      <p className="about__links">
        <a
          className="button-link"
          href={templateUrl}
          rel="noreferrer"
          target="_blank"
        >
          Use this template
        </a>
        <a href={repositoryUrl} rel="noreferrer" target="_blank">
          Browse the source
        </a>
      </p>
      <p>
        Work through the{" "}
        <a
          href={`${sourceUrl("README.md")}#template-cleanup-checklist`}
          rel="noreferrer"
          target="_blank"
        >
          cleanup checklist in the README
        </a>
        , then delete <code>src/react-app/features/home</code>,{" "}
        <code>src/react-app/features/about</code> and{" "}
        <code>src/worker/features/greeting</code>. The layout, base styles,
        error handling and API tooling stay.
      </p>
    </section>
  </article>
);

export default AboutPage;
