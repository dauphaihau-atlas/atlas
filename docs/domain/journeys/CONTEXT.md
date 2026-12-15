# Atlas Journeys

Atlas Journeys owns editorial biblical itineraries as ordered stops on OpenBible places, including journey identity, narrative context, stop ordering, and route geometry for map rendering.

## Language

**Journey**:
A named editorial biblical route, such as a missionary journey, composed of ordered Stops over OpenBible places.
_Avoid_: Trip, tour, itinerary

**Stop**:
One ordered position on a Journey that references an OpenBible Place by slug.
_Avoid_: Checkpoint, leg

**Stop Order**:
The sequence number that places a Stop within its Journey.
_Avoid_: Index, position

**Route**:
The visual path drawn between consecutive Stops on the map.
_Avoid_: Line, polyline

**Journey Era**:
An editorial historical grouping that orders Journeys for display.
_Avoid_: Period, epoch

## Relationships

- A **Journey** has two or more **Stops**.
- A **Stop** references exactly one Place by slug, and that Place must have an accepted Identification; a Pending Place cannot be a Stop.
- **Stop Order** is unique within a **Journey**.
- A **Route** connects **Stops** in **Stop Order** as a direct line between consecutive Stops; there is no waypoint or editorial place layer.
- Journeys are stops-only: `referenceIds` is empty for every Journey, so a Journey cites no Bible References.
- Deleting a referenced **Place** requires resolving every **Journey** that uses it.
- **Journeys** and **Journey Eras** are editorial; their Stops are OpenBible place slugs.
