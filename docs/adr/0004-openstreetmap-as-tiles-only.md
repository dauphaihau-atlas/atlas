# OpenStreetMap is used as hosted tiles only

## Status

Accepted.

## Context

Modern geography comes from OpenStreetMap. Importing OSM features would give queryable ground truth but makes Atlas's database a derivative database under ODbL share-alike, which conflicts with keeping the biblical and editorial data under Atlas's own terms.

## Decision

OSM appears only through hosted vector tiles (OpenFreeMap public instance). Atlas does not import OSM features, geometry, or object ids into PostGIS. The database stores biblical Places, Identifications, and curated layers; "modern geography" in the product means the OSM-rendered tiles.

## Consequences

- Map attribution must credit OpenStreetMap contributors and the tile provider on every map surface.
- Atlas cannot query OSM objects for features such as nearby churches or rivers; those wait for a deliberate, separately-licensed import.
- Custom layers are drawn from Atlas data as GeoJSON on top of the hosted style.

## Alternatives Considered

- Store OSM ids per identification: light provenance, but ties records to an external database and blurs the license boundary.
- Import selected OSM features into PostGIS: maximum control, ODbL derivative-database obligations and tile infrastructure.
