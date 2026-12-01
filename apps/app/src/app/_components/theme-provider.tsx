'use client';

import { createThemeProvider } from '@shared/components/create-theme-provider';

function shouldForceLightTheme(pathname: string | null) {
  return pathname === '/';
}

export default createThemeProvider(shouldForceLightTheme);
