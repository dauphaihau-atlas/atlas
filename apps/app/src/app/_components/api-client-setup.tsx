'use client';

import { useEffect } from 'react';

import { configureApiClient } from '@shared/lib/api-client';

export function ApiClientSetup() {
  useEffect(() => {
    configureApiClient({
      onUnauthorized: () => {
        if (typeof window === 'undefined') {
          return;
        }

        if (window.location.pathname !== '/') {
          window.location.replace('/');
        }
      },
    });

    return () => {
      configureApiClient({
        onUnauthorized: null,
      });
    };
  }, []);

  return null;
}
