import localFont from 'next/font/local';

const beVietnamPro = localFont({
  src: '../fonts/be-vietnam-pro-variable.woff2',
  weight: '100 900',
  variable: '--font-be-vietnam-pro',
  display: 'swap',
  preload: true,
  adjustFontFallback: 'Arial',
});

const literata = localFont({
  src: '../fonts/literata-variable.woff2',
  weight: '200 900',
  variable: '--font-literata',
  display: 'swap',
  preload: true,
  adjustFontFallback: 'Times New Roman',
});

const geistMono = localFont({
  src: '../fonts/geist-mono-variable.woff2',
  weight: '100 900',
  variable: '--font-geist-mono',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
});

/** CSS variable classes that feed the `font-sans`, `font-serif`, and `font-mono` tokens. */
export const appFontClassName = [
  beVietnamPro.variable,
  literata.variable,
  geistMono.variable,
].join(' ');
