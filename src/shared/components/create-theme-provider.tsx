'use client';

import type * as React from 'react';
import { usePathname } from 'next/navigation';
import { ThemeProvider as NextThemesProvider } from 'next-themes';

type ShouldForceLightTheme = (pathname: string | null) => boolean;

export function createThemeProvider(
  shouldForceLightTheme: ShouldForceLightTheme,
) {
  return function ThemeProvider({
    children,
    ...props
  }: React.ComponentProps<typeof NextThemesProvider>) {
    const pathname = usePathname();
    const forcedTheme = shouldForceLightTheme(pathname) ? 'light' : props.forcedTheme;

    return (
      <NextThemesProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
        {...props}
        forcedTheme={forcedTheme}
      >
        {children}
      </NextThemesProvider>
    );
  };
}
