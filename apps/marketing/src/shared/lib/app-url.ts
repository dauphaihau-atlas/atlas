export function getAppUrl() {
  const host = process.env.NEXT_PUBLIC_APP_HOST?.trim();

  if (!host) {
    return 'https://app.elora.hau.sarl';
  }

  if (host.startsWith('http://') || host.startsWith('https://')) {
    return host;
  }

  return `https://${host}`;
}
