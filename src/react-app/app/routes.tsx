import { Route, Switch } from "wouter";

import AboutPage from "~/features/about/pages/about-page";
import HomePage from "~/features/home/pages/home-page";

import { AppLayout } from "./layouts/app-layout";
import { NotFoundPage } from "./not-found-page";

export const AppRoutes = () => (
  <AppLayout>
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/about" component={AboutPage} />
      <Route component={NotFoundPage} />
    </Switch>
  </AppLayout>
);
