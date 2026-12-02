export function formatCoordinates(coordinates: number[]) {
  const [longitude = 0, latitude = 0] = coordinates;

  return `${longitude.toFixed(4)}, ${latitude.toFixed(4)}`;
}
