import { useState } from 'react';
import { PropertyProvider } from './context/PropertyContext';
import { ToastProvider } from './context/ToastContext';
import { ToastContainer } from './components/ui/Toast';
import { PropertyPicker } from './pages/PropertyPicker';
import { ActionPage } from './pages/ActionPage';

type Page = 'picker' | 'action';

function AppShell() {
  const [page, setPage] = useState<Page>('picker');

  return (
    <>
      {page === 'picker' && (
        <PropertyPicker onSelect={() => setPage('action')} />
      )}
      {page === 'action' && (
        <ActionPage onBack={() => setPage('picker')} />
      )}
      <ToastContainer />
    </>
  );
}

export function App() {
  return (
    <ToastProvider>
      <PropertyProvider>
        <AppShell />
      </PropertyProvider>
    </ToastProvider>
  );
}
