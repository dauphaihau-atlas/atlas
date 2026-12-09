'use client';

import { createThemeProvider } from '@/shared/components/create-theme-provider';

// TEMP: dark mode disabled app-wide.
export default createThemeProvider(() => true);
