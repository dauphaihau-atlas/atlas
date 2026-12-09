import {
  afterEach, beforeEach, describe, expect, it, vi, 
} from 'vitest';

const SUPPORT_ENV_KEYS = [
  'NEXT_PUBLIC_SUPPORT_BANK_ID',
  'NEXT_PUBLIC_SUPPORT_BANK_NAME',
  'NEXT_PUBLIC_SUPPORT_ACCOUNT_NO',
  'NEXT_PUBLIC_SUPPORT_ACCOUNT_NAME',
  'NEXT_PUBLIC_SUPPORT_TEMPLATE',
  'NEXT_PUBLIC_PAYPAL_PAYMENT_LINK',
] as const;

function stubSupportEnv(values: Partial<Record<(typeof SUPPORT_ENV_KEYS)[number], string>>) {
  for (const key of SUPPORT_ENV_KEYS) {
    vi.stubEnv(key, values[key] ?? '');
  }
}

describe('support account config', () => {
  // Dynamic imports re-evaluate the module-level env parsing after each
  // stub; a static import would be cached before the stubs apply.
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('disables the support dialog when no account is configured', async () => {
    stubSupportEnv({});

    const { SUPPORT_ACCOUNT, PAYPAL_PAYMENT_LINK } = await import('./support-account');

    expect(SUPPORT_ACCOUNT).toBeNull();
    expect(PAYPAL_PAYMENT_LINK).toBeNull();
  });

  it('parses a configured VietQR account', async () => {
    stubSupportEnv({
      NEXT_PUBLIC_SUPPORT_ACCOUNT_NAME: 'Atlas',
      NEXT_PUBLIC_SUPPORT_ACCOUNT_NO: '123456789',
      NEXT_PUBLIC_SUPPORT_BANK_ID: 'techcombank',
      NEXT_PUBLIC_SUPPORT_BANK_NAME: 'Techcombank',
      NEXT_PUBLIC_SUPPORT_TEMPLATE: 'qr_only',
    });

    const { SUPPORT_ACCOUNT, buildQrUrl } = await import('./support-account');

    expect(SUPPORT_ACCOUNT?.bankId).toBe('techcombank');
    expect(buildQrUrl(50_000, 'Atlas')).toContain(
      'techcombank-123456789-qr_only.svg',
    );
  });

  it('rejects a partially configured account', async () => {
    stubSupportEnv({
      NEXT_PUBLIC_SUPPORT_BANK_ID: 'techcombank',
    });

    await expect(import('./support-account')).rejects.toThrow(
      'NEXT_PUBLIC_SUPPORT_BANK_NAME is required',
    );
  });
});
