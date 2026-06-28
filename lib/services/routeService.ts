import { GeocodeResult } from "./geolocationService";

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Radius of Earth in kilometers
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return distance;
}

/**
 * Calculate distance between two GeocodeResult objects
 */
export function calculateDistanceBetweenLocations(
  location1: GeocodeResult,
  location2: GeocodeResult
): number {
  return calculateDistance(
    location1.coordinates.lat,
    location1.coordinates.lng,
    location2.coordinates.lat,
    location2.coordinates.lng
  );
}

/**
 * Estimate travel time based on distance
 * Assumes average speed of 30 km/h for urban areas
 */
export function estimateTravelTime(distanceKm: number, speedKmh: number = 30): number {
  // Returns time in minutes
  return Math.round((distanceKm / speedKmh) * 60);
}

/**
 * Format distance for display
 */
export function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m`;
  }
  return `${distanceKm.toFixed(1)} km`;
}

/**
 * Format time for display
 */
export function formatTravelTime(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} menit`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (remainingMinutes === 0) {
    return `${hours} jam`;
  }
  return `${hours} jam ${remainingMinutes} menit`;
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Route information type
 */
export interface RouteInfo {
  distance: number; // in kilometers
  distanceFormatted: string;
  estimatedTime: number; // in minutes
  estimatedTimeFormatted: string;
}

/**
 * Calculate route between pickup and destination
 */
export function calculateRoute(pickup: GeocodeResult, destination: GeocodeResult): RouteInfo {
  const distance = calculateDistanceBetweenLocations(pickup, destination);
  const estimatedTime = estimateTravelTime(distance);

  return {
    distance,
    distanceFormatted: formatDistance(distance),
    estimatedTime,
    estimatedTimeFormatted: formatTravelTime(estimatedTime),
  };
}

/**
 * Calculate fare estimate based on distance
 * This is a simple estimation - actual fare calculation should be done server-side
 */
export interface FareEstimate {
  baseFare: number;
  distanceFare: number;
  totalFare: number;
  formattedTotal: string;
}

export function estimateFare(distanceKm: number, serviceType: "goobar" | "foodper" | "gojper" | "jasaku" = "goobar"): FareEstimate {
  const fareConfig = {
    goobar: { base: 5000, perKm: 2500 },
    foodper: { base: 3000, perKm: 2000 },
    gojper: { base: 3500, perKm: 1500 },
    jasaku: { base: 10000, perKm: 5000 }, // per kg for delivery
  };

  const config = fareConfig[serviceType];
  const baseFare = config.base;
  const distanceFare = Math.ceil(distanceKm) * config.perKm;
  const totalFare = baseFare + distanceFare;

  return {
    baseFare,
    distanceFare,
    totalFare,
    formattedTotal: `Rp ${totalFare.toLocaleString("id-ID")}`,
  };
}
