export interface City {
  id: string;
  latitude: number;
  longitude: number;
}

// Coordinates of district headquarters (approximate city centres).
export const CITIES: City[] = [
  { id: 'lahore', latitude: 31.5204, longitude: 74.3587 },
  { id: 'multan', latitude: 30.1575, longitude: 71.5249 },
  { id: 'sahiwal', latitude: 30.6682, longitude: 73.1114 },
  { id: 'faisalabad', latitude: 31.4504, longitude: 73.135 },
  { id: 'larkana', latitude: 27.559, longitude: 68.2264 },
  { id: 'bahawalpur', latitude: 29.3956, longitude: 71.6836 },
];

export function getCity(id: string): City | undefined {
  return CITIES.find((c) => c.id === id);
}
