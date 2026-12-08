import { CssBaseline, ThemeProvider } from '@mui/material';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { router } from '@/app/router';
import { queryClient } from '@/lib/query';
import { theme } from '@/lib/theme';
import { COLOR_MODE_STORAGE_KEY, DEFAULT_COLOR_MODE } from '@/shared/constants';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider
      theme={theme}
      modeStorageKey={COLOR_MODE_STORAGE_KEY}
      defaultMode={DEFAULT_COLOR_MODE}
      noSsr
    >
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </ThemeProvider>
  </StrictMode>,
);
