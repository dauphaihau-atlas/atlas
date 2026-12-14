# Locale entry is chosen in the browser

## Status

Accepted.

## Context

The atlas ships two fully pre-rendered locale trees: English unprefixed at `/`
and Vietnamese at `/vi/`. The site is a static export (`output: 'export'` in
`next.config.ts`) with no runtime backend, so no server can
inspect `Accept-Language` or an IP address per request. `public/_redirects` only
matches paths, and both the Cloudflare asset Worker and the Netlify deploy add no
per-request code. ADR 0013 makes that constraint deliberate: the deploy artifact
is HTML, JS, CSS, and JSON.

Both locale trees and all datasets are already complete; the only missing piece
is which tree the unprefixed entry page should send a visitor to. Locale choice
is therefore an entry-point concern, not a content concern.

## Decision

- Locale detection is **client-side** and happens only on the unprefixed English
  entry route (`/`) through a route-local `LocaleDetection` component.
- The signal is the browser's own language list (`navigator.languages`, with
  `navigator.language` as fallback): any `vi` tag sends the visitor to `/vi/`,
  preserving `?query` and `#hash`; every other language keeps the English
  default. English is the implicit fallback, not an error path.
- An explicit choice from the language switcher is persisted in the
  `NEXT_LOCALE` cookie (`src/i18n/locale-preference.ts`) and
  always wins over detection. Detection never runs on `/vi/` and never redirects
  away from a deep English route, so a visitor who prefers English is not
  bounced back to Vietnamese.
- No IP geolocation is added: no edge function, Worker script, or third-party
  geo API.

## Consequences

- The English HTML can flash before the redirect; that cost is accepted because
  removing it would require a pre-paint inline script or a runtime tier.
- Indexing is unaffected: `hreflang` already advertises both locales from
  `src/i18n/metadata.ts`, and the redirect never hides either tree.
- The `NEXT_LOCALE` cookie is read and written only in the browser; static
  export cannot read it during rendering, so server-side locale negotiation
  remains impossible by design.
- Detection accuracy follows language settings, not geography. A Vietnamese
  reader with an English browser lands on English and can switch; a non-Vietnamese
  speaker in Vietnam is not forcibly localized.
- Deep links and not-found pages keep their route's locale, so shared URLs are
  stable across visitors.

## Alternatives Considered

- **Edge geo (Cloudflare `request.cf.country` or Netlify edge function)**: targets
  country instead of language, still needs a cookie to avoid trapping
  English-preferring Vietnamese readers, adds a redirect hop or rewrite, and
  introduces the runtime tier ADR 0013 removed. It buys marginal accuracy over a
  signal the browser already provides.
- **Client-side IP geolocation API**: a third-party request before content,
  ad-blocker failure modes, latency, and privacy exposure for a signal
  `navigator.languages` gives for free.
- **Server negotiation with middleware or SSR**: the conventional next-intl
  setup, but incompatible with `output: 'export'` and therefore with ADR 0013.
- **Static `Country=` redirect rules**: undocumented/legacy host behavior,
  country-only, and unable to honor the explicit-choice cookie, so it would trap
  visitors who selected English.
