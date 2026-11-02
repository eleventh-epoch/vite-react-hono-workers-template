import { Link } from "wouter";

export const NotFoundPage = () => (
  <section className="stack">
    <title>Page not found</title>
    <h1>Page not found</h1>
    <p className="muted">The page you asked for doesn’t exist or has moved.</p>
    <p>
      <Link href="/">Back to the home page</Link>
    </p>
  </section>
);
