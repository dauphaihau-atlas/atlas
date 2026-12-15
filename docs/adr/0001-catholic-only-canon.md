# Catholic-only canon

## Status

Accepted.

## Context

The atlas can be built around one canon or many. A multi-canon product would need canon selection across books, references, counts, and browsing, before the application model itself is settled.

## Decision

Atlas supports the Catholic canon only: 73 books, 46 Old Testament including the Deuterocanon, and 27 New Testament. Books, references, counts, and browsing are constrained to that canon. No canon selector is modeled.

## Consequences

- Canon scope shapes the book list: `books.ts` still defines all 73 books. The imported OpenBible data contributes no Deuterocanonical geography or references, and no editorial place or reference dataset remains to supply them (ADR 0016), so those books are canonically modeled but not yet covered by atlas data until curated.
- Reference numbering choices stay independent of canon scope because the reference model is structured, not text-derived (ADR 0003).
- Adding another canon later means new book and reference rows plus a canon dimension, not a flag on existing rows.

## Alternatives Considered

- Protestant-only scope: smaller, but contradicts the product.
- Multi-canon from the start: multiplies book, reference, and UI complexity before any dataset exists.
