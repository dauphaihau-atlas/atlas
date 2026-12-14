# The atlas is a static site with build-time data

## Status

Accepted.

## Context

The atlas is a read-mostly product: the dataset changes through editorial pull
requests and dataset snapshots, not through user writes. A runtime API, a
PostgreSQL/PostGIS database, a cache, and a queue were carried for behavior the
product does not need yet, and they made every deploy depend on server
infrastructure and credentials.

The web app already renders a localized App Router surface and the data pipeline
already produces validated artifacts from versioned sources. What was missing was
the decision to treat those artifacts and the exported site as the product.

## Decision

- The web app is a Next.js **static export**; the `apps/landing` workspace is an
  empty placeholder and nothing is built from it. The deploy artifact is a
  directory of HTML, JS, CSS, and JSON.
- Place data is generated at **build time** by `tools/data` from versioned
  source files, validated with Zod, and emitted as `manifest.json` plus one
  GeoJSON file per locale, sorted by slug and stamped with a content version.
- The shipped product has **no runtime backend**: no application server,
  database, cache, queue, or authentication service.
- Locale-prefixed routes (`/vi`, `/en`) are exported as directories, and the
  static host redirects `/` to the default locale through its redirect file
  (`_redirects` on Netlify-style hosts).

## Consequences

- Hosting is any static CDN or file host; there is no server, database, or
  secret to operate.
- Data correctness moves into the generator's validation, its tests, and CI; a
  bad dataset fails the build instead of a request.
- Dataset and editorial changes require a rebuild and redeploy instead of a
  write to a live database.
- Search, filtering, and detail lookups run in the browser over the static
  GeoJSON, which bounds the practical dataset size per locale.
- Accounts and saved places need a separately introduced backend before that
  phase can ship.
- Root-locale routing depends on host redirect configuration; hosts without
  `_redirects` support need an equivalent rule.
- Superseded the retired ADRs 0006 (versioned database upserts) and 0010
  (stored normalized search column); there is no database projection or
  server-side search anymore.

## Alternatives Considered

- **NestJS + PostgreSQL/PostGIS runtime API**: dynamic spatial queries, auth,
  and scheduled imports, at the cost of server operations, credentials, and
  latency for a read-mostly dataset.
- **Vite single-page app**: a lighter build toolchain, but it drops the App
  Router static route export, next-intl integration, and the existing app
  structure; the client would need a rewrite.
- **SSR or ISR Next deployment**: near-static output with a server process, but
  it adds runtime cost and deployment complexity without dynamic data.
- **Vendored generated artifacts**: committing the GeoJSON would remove the
  build step, but it hides the source-to-artifact relationship and makes
  determinism harder to review.
