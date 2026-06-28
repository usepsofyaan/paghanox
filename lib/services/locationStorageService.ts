import AsyncStorage from "@react-native-async-storage/async-storage";

const RECENT_LOCATIONS_KEY = "recent_locations";
const MAX_RECENT_LOCATIONS = 5;

export interface SavedLocation {
  id: string;
  address: string;
  latitude: number;
  longitude: number;
  label?: string;
  type: "pickup" | "destination" | "recent";
  savedAt: number;
}

// Input type for saving (simpler, without auto-generated fields)
interface LocationSaveInput {
  address: string;
  latitude: number;
  longitude: number;
  label?: string;
}

/**
 * Get recent locations from storage
 */
export async function getRecentLocations(): Promise<SavedLocation[]> {
  try {
    const stored = await AsyncStorage.getItem(RECENT_LOCATIONS_KEY);
    if (!stored) return [];

    const locations = JSON.parse(stored) as SavedLocation[];
    // Sort by savedAt descending (newest first)
    return locations.sort((a, b) => b.savedAt - a.savedAt);
  } catch (error) {
    console.error("[LocationStorage] getRecentLocations error:", error);
    return [];
  }
}

/**
 * Save a location to recent locations
 */
export async function saveToRecentLocations(location: LocationSaveInput): Promise<void> {
  try {
    // Get existing recent locations
    const recentLocations = await getRecentLocations();

    // Check if this location already exists (by coordinates)
    const existingIndex = recentLocations.findIndex(
      (loc) =>
        Math.abs(loc.latitude - location.latitude) < 0.0001 &&
        Math.abs(loc.longitude - location.longitude) < 0.0001
    );

    // Remove if exists (will be re-added at top)
    if (existingIndex !== -1) {
      recentLocations.splice(existingIndex, 1);
    }

    // Create new saved location
    const newLocation: SavedLocation = {
      id: `recent_${Date.now()}`,
      address: location.address,
      latitude: location.latitude,
      longitude: location.longitude,
      label: location.label,
      type: "recent",
      savedAt: Date.now(),
    };

    // Add to beginning
    recentLocations.unshift(newLocation);

    // Limit to max recent locations
    const trimmedLocations = recentLocations.slice(0, MAX_RECENT_LOCATIONS);

    // Save back to storage
    await AsyncStorage.setItem(RECENT_LOCATIONS_KEY, JSON.stringify(trimmedLocations));
  } catch (error) {
    console.error("[LocationStorage] saveToRecentLocations error:", error);
  }
}

/**
 * Remove a location from recent locations
 */
export async function removeFromRecentLocations(locationId: string): Promise<void> {
  try {
    const recentLocations = await getRecentLocations();
    const filtered = recentLocations.filter((loc) => loc.id !== locationId);
    await AsyncStorage.setItem(RECENT_LOCATIONS_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error("[LocationStorage] removeFromRecentLocations error:", error);
  }
}

/**
 * Clear all recent locations
 */
export async function clearRecentLocations(): Promise<void> {
  try {
    await AsyncStorage.removeItem(RECENT_LOCATIONS_KEY);
  } catch (error) {
    console.error("[LocationStorage] clearRecentLocations error:", error);
  }
}

/**
 * Save favorite locations (for future use - home, office, etc.)
 */
const FAVORITE_LOCATIONS_KEY = "favorite_locations";

export async function getFavoriteLocations(): Promise<SavedLocation[]> {
  try {
    const stored = await AsyncStorage.getItem(FAVORITE_LOCATIONS_KEY);
    if (!stored) return [];
    return JSON.parse(stored) as SavedLocation[];
  } catch (error) {
    console.error("[LocationStorage] getFavoriteLocations error:", error);
    return [];
  }
}

export async function saveFavoriteLocation(location: SavedLocation, label: string): Promise<void> {
  try {
    const favorites = await getFavoriteLocations();

    const newFavorite: SavedLocation = {
      id: location.id || `fav_${Date.now()}`,
      address: location.address,
      latitude: location.latitude,
      longitude: location.longitude,
      label,
      type: "destination",
      savedAt: Date.now(),
    };

    favorites.push(newFavorite);
    await AsyncStorage.setItem(FAVORITE_LOCATIONS_KEY, JSON.stringify(favorites));
  } catch (error) {
    console.error("[LocationStorage] saveFavoriteLocation error:", error);
  }
}

/**
 * Remove a location from favorite locations
 */
export async function removeFromFavoriteLocations(locationId: string): Promise<void> {
  try {
    const favorites = await getFavoriteLocations();
    const filtered = favorites.filter((loc) => loc.id !== locationId);
    await AsyncStorage.setItem(FAVORITE_LOCATIONS_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error("[LocationStorage] removeFromFavoriteLocations error:", error);
  }
}

/**
 * Clear all favorite locations
 */
export async function clearFavoriteLocations(): Promise<void> {
  try {
    await AsyncStorage.removeItem(FAVORITE_LOCATIONS_KEY);
  } catch (error) {
    console.error("[LocationStorage] clearFavoriteLocations error:", error);
  }
}
