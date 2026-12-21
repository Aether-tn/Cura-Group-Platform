import AppRoutes from './router';
import { AppProviders } from './providers';

function App() {
  return (
    <AppProviders>
      <AppRoutes />
    </AppProviders>
  );
}

export default App;
