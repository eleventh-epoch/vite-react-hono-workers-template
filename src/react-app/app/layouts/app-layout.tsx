import type { ReactNode } from "react";
import { Link, useRoute } from "wouter";

import { repositoryUrl, templateUrl } from "~/shared/lib/repository";
import { GitHubIcon } from "~/shared/ui/github-icon";

import "./app-layout.css";

const NavLink = ({ children, href }: { children: ReactNode; href: string }) => {
  const [isActive] = useRoute(href);
  return (
    <Link aria-current={isActive ? "page" : undefined} href={href}>
      {children}
    </Link>
  );
};

export const AppLayout = ({ children }: { children: ReactNode }) => (
  <>
    <header className="app-header">
      <div className="app-header__inner container">
        <Link className="app-header__brand" href="/">
          Workers starter
        </Link>
        <nav aria-label="Main">
          <ul className="app-header__nav">
            <li>
              <NavLink href="/">Home</NavLink>
            </li>
            <li>
              <NavLink href="/about">About</NavLink>
            </li>
            <li>
              <a
                className="app-header__github"
                href={repositoryUrl}
                rel="noreferrer"
                target="_blank"
              >
                <GitHubIcon />
                GitHub
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
    <main className="app-main container">{children}</main>
    <footer className="app-footer">
      <div className="app-footer__inner muted container">
        <p>
          A starter for React, Hono and Cloudflare Workers.{" "}
          <a href={templateUrl} rel="noreferrer" target="_blank">
            Use this template
          </a>
        </p>
        <a href={repositoryUrl} rel="noreferrer" target="_blank">
          Source on GitHub
        </a>
      </div>
    </footer>
  </>
);
