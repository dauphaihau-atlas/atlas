const VIETQR_TEMPLATES = ['compact', 'compact2', 'qr_only', 'print', 'loax'];

function readSupportEnv(name: string, value: string | undefined) {
  const trimmed = value?.trim();

  if (!trimmed) {
    throw new Error(
      `${name} is required. Set it in .env.local and rebuild.`,
    );
  }

  return trimmed;
}

function parseAccountNo(value: string | undefined) {
  const accountNo = readSupportEnv('NEXT_PUBLIC_SUPPORT_ACCOUNT_NO', value);

  if (!/^[A-Za-z0-9]{6,19}$/.test(accountNo)) {
    throw new Error(
      'NEXT_PUBLIC_SUPPORT_ACCOUNT_NO must be 6–19 letters or digits.',
    );
  }

  return accountNo;
}

function parseTemplate(value: string | undefined) {
  const template = value?.trim() || 'qr_only';

  if (!VIETQR_TEMPLATES.includes(template)) {
    throw new Error(
      `NEXT_PUBLIC_SUPPORT_TEMPLATE must be one of: ${VIETQR_TEMPLATES.join(', ')}.`,
    );
  }

  return template;
}

const PAYPAL_HOSTS = ['paypal.com', 'www.paypal.com', 'paypal.me', 'www.paypal.me'];

function parsePaypalLink(value: string | undefined) {
  const trimmed = value?.trim();

  if (!trimmed) {
    return null;
  }

  let url: URL;

  try {
    url = new URL(trimmed);
  }
  catch {
    throw new Error('NEXT_PUBLIC_PAYPAL_PAYMENT_LINK must be a valid URL.');
  }

  if (url.protocol !== 'https:' || !PAYPAL_HOSTS.includes(url.hostname)) {
    throw new Error(
      'NEXT_PUBLIC_PAYPAL_PAYMENT_LINK must be an https paypal.com or paypal.me link.',
    );
  }

  return url.toString();
}

function parseSupportAccount() {
  const values = {
    bankId: process.env.NEXT_PUBLIC_SUPPORT_BANK_ID,
    bankName: process.env.NEXT_PUBLIC_SUPPORT_BANK_NAME,
    accountNo: process.env.NEXT_PUBLIC_SUPPORT_ACCOUNT_NO,
    accountName: process.env.NEXT_PUBLIC_SUPPORT_ACCOUNT_NAME,
  };
  const configured = Object.values(values).some((value) => value?.trim());

  // VietQR is optional; an unset account hides the option instead of failing
  // the static export.
  if (!configured) {
    return null;
  }

  // Public values: they ship in the client bundle and the QR URL either way.
  return {
    bankId: readSupportEnv('NEXT_PUBLIC_SUPPORT_BANK_ID', values.bankId),
    bankName: readSupportEnv('NEXT_PUBLIC_SUPPORT_BANK_NAME', values.bankName),
    accountNo: parseAccountNo(values.accountNo),
    accountName: readSupportEnv(
      'NEXT_PUBLIC_SUPPORT_ACCOUNT_NAME',
      values.accountName,
    ),
    template: parseTemplate(process.env.NEXT_PUBLIC_SUPPORT_TEMPLATE),
  } as const;
}

export const SUPPORT_ACCOUNT = parseSupportAccount();

// Optional: the dialog hides the PayPal option when unset.
export const PAYPAL_PAYMENT_LINK = parsePaypalLink(
  process.env.NEXT_PUBLIC_PAYPAL_PAYMENT_LINK,
);

export const PAYPAL_AMOUNT_PRESETS = [1, 2, 5] as const;

function parsePaypalAmountBase(link: string | null) {
  if (!link) {
    return null;
  }

  const url = new URL(link);
  const segments = url.pathname.split('/').filter(Boolean);
  const isShortLink = url.hostname === 'paypal.me'
    || url.hostname === 'www.paypal.me';
  const isProfileLink = (url.hostname === 'paypal.com'
    || url.hostname === 'www.paypal.com') && segments[0] === 'paypalme';

  if (!isShortLink && !isProfileLink) {
    return null;
  }

  const expectedSegments = isShortLink ? 1 : 2;

  if (segments.length !== expectedSegments) {
    throw new Error(
      'NEXT_PUBLIC_PAYPAL_PAYMENT_LINK must be the base PayPal.Me link without an amount; the dialog appends /<amount>USD.',
    );
  }

  return url;
}

const PAYPAL_AMOUNT_BASE = parsePaypalAmountBase(PAYPAL_PAYMENT_LINK);

// False for hosted Payment Links, which already fix their own price.
export const PAYPAL_SUPPORTS_AMOUNT = PAYPAL_AMOUNT_BASE !== null;

export function buildPaypalUrl(amountUsd: number) {
  if (!PAYPAL_PAYMENT_LINK) {
    return null;
  }

  if (!PAYPAL_AMOUNT_BASE) {
    return PAYPAL_PAYMENT_LINK;
  }

  const url = new URL(PAYPAL_AMOUNT_BASE.toString());
  url.pathname = `${url.pathname.replace(/\/$/, '')}/${amountUsd}USD`;

  return url.toString();
}

export function buildQrUrl(amount: number, memo: string) {
  if (!SUPPORT_ACCOUNT) {
    throw new Error('NEXT_PUBLIC_SUPPORT_* variables are not configured.');
  }

  const params = new URLSearchParams({ amount: String(amount) });

  if (memo) {
    params.set('addInfo', memo);
  }
  params.set('accountName', SUPPORT_ACCOUNT.accountName);

  const query = params.toString().replace(/\+/g, '%20');

  return `https://img.vietqr.io/image/${SUPPORT_ACCOUNT.bankId}-${SUPPORT_ACCOUNT.accountNo}-${SUPPORT_ACCOUNT.template}.svg?${query}`;
}
