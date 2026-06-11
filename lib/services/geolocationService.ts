import AsyncStorage from "@react-native-async-storage/async-storage";

export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp: number;
}

export interface GeocodeResult {
  formatted: string;
  city?: string;
  state?: string;
  country?: string;
  country_code?: string;
  postal_code?: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  timestamp: number;
}

export interface GeolocationError {
  code: string;
  message: string;
}

const OPENCAGE_BASE_URL = "https://api.opencagedata.com/geocode/v1/json";
const CACHE_KEY = "user_location_cache";
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

/**
 * Get OpenCage API Key from environment variables
 */
function getApiKey(): string {
  const apiKey = process.env.EXPO_PUBLIC_OPENCAGE_API_KEY;
  if (!apiKey) {
    throw new Error("OpenCage API Key is not configured. Please add EXPO_PUBLIC_OPENCAGE_API_KEY to .env");
  }
  return apiKey;
}

/**
 * Reverse geocode coordinates to get address
 */
export async function reverseGeocode(latitude: number, longitude: number): Promise<GeocodeResult> {
  try {
    const apiKey = getApiKey();
    const url = `${OPENCAGE_BASE_URL}?key=${apiKey}&q=${latitude}+${longitude}&pretty=1&language=id`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`OpenCage API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.results && data.results.length > 0) {
      const result = data.results[0];
      const formatted = result.formatted;
      const components = result.components;

      return {
        formatted,
        city: components.city || components.town || components.county || "",
        state: components.state || "",
        country: components.country || "",
        country_code: components.country_code || "",
        postal_code: components.postal_code || "",
        coordinates: {
          lat: result.geometry.lat,
          lng: result.geometry.lng,
        },
        timestamp: Date.now(),
      };
    }

    throw new Error("No geocoding results found");
  } catch (error) {
    console.error("[GeolocationService] reverseGeocode error:", error);
    throw error;
  }
}

/**
 * Forward geocode address to get coordinates
 */
export async function forwardGeocode(address: string): Promise<GeocodeResult> {
  try {
    const apiKey = getApiKey();
    const url = `${OPENCAGE_BASE_URL}?key=${apiKey}&q=${encodeURIComponent(address)}&pretty=1&language=id`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`OpenCage API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.results && data.results.length > 0) {
      const result = data.results[0];
      const formatted = result.formatted;
      const components = result.components;

      return {
        formatted,
        city: components.city || components.town || components.county || "",
        state: components.state || "",
        country: components.country || "",
        country_code: components.country_code || "",
        postal_code: components.postal_code || "",
        coordinates: {
          lat: result.geometry.lat,
          lng: result.geometry.lng,
        },
        timestamp: Date.now(),
      };
    }

    throw new Error("No geocoding results found");
  } catch (error) {
    console.error("[GeolocationService] forwardGeocode error:", error);
    throw error;
  }
}

/**
 * Get cached location if valid
 */
export async function getCachedLocation(): Promise<GeocodeResult | null> {
  try {
    const cached = await AsyncStorage.getItem(CACHE_KEY);
    if (!cached) return null;

    const locationData = JSON.parse(cached) as GeocodeResult;
    const now = Date.now();

    // Check if cache is still valid
    if (now - locationData.timestamp < CACHE_DURATION) {
      return locationData;
    }

    // Cache expired, remove it
    await AsyncStorage.removeItem(CACHE_KEY);
    return null;
  } catch (error) {
    console.error("[GeolocationService] getCachedLocation error:", error);
    return null;
  }
}

/**
 * Save location to cache
 */
export async function saveCachedLocation(location: GeocodeResult): Promise<void> {
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(location));
  } catch (error) {
    console.error("[GeolocationService] saveCachedLocation error:", error);
  }
}

/**
 * Clear location cache
 */
export async function clearLocationCache(): Promise<void> {
  try {
    await AsyncStorage.removeItem(CACHE_KEY);
  } catch (error) {
    console.error("[GeolocationService] clearLocationCache error:", error);
  }
}

/**
 * Get simple city name from coordinates
 */
export function extractCityName(geocodeResult: GeocodeResult): string {
  const city = geocodeResult.city || geocodeResult.state || geocodeResult.country || "Tidak diketahui";
  return city;
}

/**
 * Get simple address format (City, Country)
 */
export function getSimpleAddress(geocodeResult: GeocodeResult): string {
  const city = geocodeResult.city || geocodeResult.state || "";
  const country = geocodeResult.country || "";

  if (city && country) {
    return `${city}, ${country}`;
  }

  return city || country || geocodeResult.formatted || "Tidak diketahui";
}
