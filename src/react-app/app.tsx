import { ErrorBoundary } from "./app/error-boundary";
import { AppProviders } from "./app/providers";
import { AppRoutes } from "./app/routes";

const App = () => (
  <ErrorBoundary>
    <AppProviders>
      <AppRoutes />
    </AppProviders>
  </ErrorBoundary>
);

export default App;
