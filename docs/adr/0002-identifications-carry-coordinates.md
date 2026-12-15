# Identifications carry coordinates, not places

## Status

Accepted.

## Context

The original glossary said a Place has exactly one set of coordinates. Disputed identifications and unlocated places do not fit that: the archaeological match itself is the uncertain thing, and one Place can have several candidates.

## Decision

A Place has zero or more Identifications. Coordinates belong to a Modern Site, never to a Place; an Identification links the two, and one Modern Site may be matched by the Identifications of several Places. At most one Identification per Place is the Primary Identification, and it is what the map and counts use; an editor chooses it, and confidence is not part of that choice. Identification Status (identified, proposed, pending) and Identification Confidence (high, medium, low) are separate fields. Places may carry external identifiers for future adapters, but no dataset shape leaks into the model.

## Consequences

- A Place with no Identification is a Pending Place; it stays browsable and searchable but has no map point.
- Disputed candidates remain visible instead of being discarded.
- A Modern Site's coordinates exist once, so candidate Identifications and Places sharing a site cannot drift apart.
- The place detail payload exposes Identifications, status, confidence, and sources rather than a single coordinate pair.
- Identification confidence is an editorial bucket over imported scores (ADR 0016); the raw dataset scores stay on each Identification and the UI labels imported identifications rather than presenting them as verified fact.

## Alternatives Considered

- One point per Place with disputes as prose: simpler schema, loses candidate data and pending places.
- Atlas only contains identified places: avoids pending rows but silently drops part of the canon.
