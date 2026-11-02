import { Link } from "wouter";

import cloudflareLogo from "~/assets/Cloudflare_Logo.svg";
import honoLogo from "~/assets/hono.svg";
import reactLogo from "~/assets/react.svg";
import { repositoryUrl, sourceUrl, templateUrl } from "~/shared/lib/repository";
import { GitHubIcon } from "~/shared/ui/github-icon";

import { GreetingForm } from "../components/greeting-form";
import { GreetingQuery } from "../components/greeting-query";

import "./home-page.css";

const stack = [
  { href: "https://vite.dev", logo: "/vite.svg", name: "Vite" },
  { href: "https://react.dev", logo: reactLogo, name: "React" },
  { href: "https://hono.dev", logo: honoLogo, name: "Hono" },
  {
    href: "https://developers.cloudflare.com/workers/",
    logo: cloudflareLogo,
    name: "Cloudflare Workers",
  },
];

const contractSteps = [
  {
    label: "src/worker/features/greeting/schemas.ts",
    source: "src/worker/features/greeting/schemas.ts",
    text: "Zod schemas define the request and response shapes.",
  },
  {
    label: "src/worker/features/greeting/routes.ts",
    source: "src/worker/features/greeting/routes.ts",
    text: "Routes validate inputs with validate() and document every response with describeRoute.",
  },
  {
    label: "pnpm run api:generate",
    source: "scripts/generate-openapi.ts",
    text: "The Hono app is exported as an OpenAPI spec, and Orval generates typed hooks from it.",
  },
  {
    label: "src/react-app/shared/api/generated/client.ts",
    source: "src/react-app/shared/api/generated/client.ts",
    text: "Components import the generated hooks. Failures arrive as a typed ApiError.",
  },
];

/** Lets long paths wrap after each slash rather than mid-name. */
const BreakablePath = ({ path }: { path: string }) =>
  path.split("/").map((part, index, parts) => (
    // oxlint-disable-next-line react/no-array-index-key -- Path segments are static and may repeat.
    <span key={index}>
      {part}
      {index < parts.length - 1 ? (
        <>
          /<wbr />
        </>
      ) : null}
    </span>
  ));

const HomePage = () => (
  <div className="home">
    <title>Vite + React + Hono on Cloudflare Workers</title>

    <section aria-labelledby="hero-heading" className="home__hero stack">
      <h1 id="hero-heading">Vite + React + Hono on Cloudflare Workers</h1>
      <p className="home__lead muted">
        A single-page app and a typed API in one Worker. The API contract is
        generated from the server, so the client never drifts.
      </p>
      <ul aria-label="Stack" className="home__stack">
        {stack.map((item) => (
          <li key={item.name}>
            <a href={item.href} rel="noreferrer" target="_blank">
              <img alt="" height="20" src={item.logo} width="20" />
              {item.name}
            </a>
          </li>
        ))}
      </ul>
      <div className="home__cta">
        <a
          className="button-link"
          href={templateUrl}
          rel="noreferrer"
          target="_blank"
        >
          Use this template
        </a>
        <a
          className="button-link button-link--secondary"
          href={repositoryUrl}
          rel="noreferrer"
          target="_blank"
        >
          <GitHubIcon />
          View on GitHub
        </a>
      </div>
      <p className="home__actions">
        <a href="/api/openapi.json">View the OpenAPI spec</a>
        <Link href="/about">Commands and next steps</Link>
      </p>
    </section>

    <section aria-labelledby="demo-heading" className="home__section stack">
      <div>
        <h2 id="demo-heading">Try the API</h2>
        <p className="muted">
          Both panels call the Worker through generated hooks and show the raw
          JSON response.
        </p>
      </div>
      <div className="home__demo">
        <GreetingQuery />
        <GreetingForm />
      </div>
    </section>

    <section aria-labelledby="flow-heading" className="home__section stack">
      <h2 id="flow-heading">How a request stays typed</h2>
      <ol className="home__flow">
        {contractSteps.map((step) => (
          <li key={step.label}>
            <a href={sourceUrl(step.source)} rel="noreferrer" target="_blank">
              <code>
                <BreakablePath path={step.label} />
              </code>
            </a>
            <p className="muted">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  </div>
);

export default HomePage;
