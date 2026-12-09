/** Screen-space point, matching MapLibre's projected pixel coordinates. */
export type ScreenPoint = { x: number; y: number };

/** Axis-aligned text box in screen pixels. */
export type LabelRect = {
  left: number;
  right: number;
  top: number;
  bottom: number;
};

/** Conservative glyph width relative to the rendered text size. */
const GLYPH_WIDTH_RATIO = 0.55;

/** `text-offset: [0, 0.9]` with `text-anchor: 'top'`, in em units. */
const LABEL_OFFSET_Y = 0.9;

/**
 * Label size in pixels, mirroring the label layer's zoom interpolation:
 * 11px at zoom 4, 12px at 7, 13px at 9, and 14px from zoom 12 on.
 */
export function labelTextSize(zoom: number): number {
  if (zoom <= 4) {
    return 11;
  }

  if (zoom <= 7) {
    return 11 + ((zoom - 4) / 3);
  }

  if (zoom <= 9) {
    return 12 + ((zoom - 7) / 2);
  }

  if (zoom < 12) {
    return 13 + ((zoom - 9) / 3);
  }

  return 14;
}

/**
 * Approximate the text box of a place label anchored at `anchor`. The label
 * sits below its anchor (top anchor plus the 0.9em offset) and is centered
 * horizontally, so the conservative box covers the rendered glyphs.
 */
export function labelRect(anchor: ScreenPoint, name: string, zoom: number): LabelRect {
  const size = labelTextSize(zoom);
  const width = Math.max(name.length, 1) * size * GLYPH_WIDTH_RATIO;
  const top = anchor.y + (size * LABEL_OFFSET_Y);

  return {
    left: anchor.x - (width / 2),
    right: anchor.x + (width / 2),
    top,
    bottom: top + size,
  };
}

/**
 * Whether a rectangular label box touches or overlaps a cluster circle using
 * the clamped nearest-point distance. Tangency counts as an intersection so
 * labels stay clear of the circle's stroke.
 */
export function rectIntersectsCircle(
  rect: LabelRect,
  center: ScreenPoint,
  radius: number,
): boolean {
  const nearestX = Math.min(Math.max(center.x, rect.left), rect.right);
  const nearestY = Math.min(Math.max(center.y, rect.top), rect.bottom);
  const dx = center.x - nearestX;
  const dy = center.y - nearestY;

  return (dx * dx) + (dy * dy) <= radius * radius;
}
