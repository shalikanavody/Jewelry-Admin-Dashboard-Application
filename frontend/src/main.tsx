import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './theme/GlobalStyles.css';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <Toaster
        position="top-right"
        containerStyle={{ zIndex: 99999 }}
        toastOptions={{
          duration: 4000,
          style: {
            borderRadius: '10px',
            background: 'var(--color-bg-secondary)',
            color: 'var(--color-text-body)',
            border: '1px solid var(--color-border-strong)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.35)',
          },
        }}
      />
    </QueryClientProvider>
  </React.StrictMode>
);
