import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import { useUserLocation } from "@/app/home/hooks/useUserLocation";
import { forwardGeocode, GeocodeResult } from "@/lib/services/geolocationService";
import {
  getFavoriteLocations,
  getRecentLocations,
  removeFromFavoriteLocations,
  removeFromRecentLocations,
  SavedLocation,
  saveToRecentLocations,
} from "@/lib/services/locationStorageService";
import { setDestinationLocation, setPickupLocation } from "@/features/location/store/location.slice";
import { selectPickupLocation } from "@/features/location/store/location.selectors";
import { LocationAddress } from "@/features/location/types/location.types";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

// ============================================================================
// TYPES
// ============================================================================

type LocationSelectionMode = "pickup" | "destination";

interface SearchResult extends GeocodeResult {
  isSearchResult: true;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const SEARCH_DEBOUNCE_MS = 500;
const MIN_SEARCH_CHARS = 3;
const EMPTY_STRING = "";

const ModeConfig = {
  pickup: {
    title: "Pilih Lokasi Jemput",
    locationLabel: "Lokasi Jemput",
    useCurrentLocationTitle: "Gunakan Lokasi Saat Ini",
    emptyStateText: "Ketik alamat atau gunakan lokasi saat ini",
    deleteAlertTitle: "Hapus Riwayat",
    deleteAlertMessage: "Apakah Anda yakin ingin menghapus lokasi ini dari riwayat?",
  },
  destination: {
    title: "Pilih Tujuan",
    locationLabel: "Tujuan",
    useCurrentLocationTitle: "Gunakan Lokasi Saat Ini",
    emptyStateText: "Ketik alamat atau gunakan lokasi saat ini",
    deleteAlertTitle: "Hapus Riwayat",
    deleteAlertMessage: "Apakah Anda yakin ingin menghapus lokasi ini dari riwayat?",
  },
} as const;

const LocationTypeConfig = {
  search: { icon: "location", iconColor: "#0F9D58", bgColor: "#E8F5E9" },
  recent: { icon: "time", iconColor: "#6B7280", bgColor: "#E8F5E9" },
  favorite: { icon: "star", iconColor: "#CA8A04", bgColor: "#FEF9C3" },
  currentLocation: { icon: "navigate", iconColor: "#0F9D58", bgColor: "#E8F5E9" },
} as const;

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Extract address from different location types
 */
const getAddressFromLocation = (location: GeocodeResult | SavedLocation): string => {
  return "formatted" in location ? location.formatted : location.address;
};

/**
 * Extract latitude from different location types
 */
const getLatitudeFromLocation = (location: GeocodeResult | SavedLocation): number => {
  return "coordinates" in location ? location.coordinates.lat : location.latitude;
};

/**
 * Extract longitude from different location types
 */
const getLongitudeFromLocation = (location: GeocodeResult | SavedLocation): number => {
  return "coordinates" in location ? location.coordinates.lng : location.longitude;
};

/**
 * Extract label from location if exists
 */
const getLabelFromLocation = (location: GeocodeResult | SavedLocation): string | undefined => {
  return "label" in location ? location.label : undefined;
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function SelectLocationScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "light"];

  // Route params
  const { mode: routeMode } = useLocalSearchParams<{ mode?: LocationSelectionMode }>();

  // Redux state
  const pickupFromRedux = useSelector(selectPickupLocation);

  // Location hook
  const { location: currentLocation, loading: locationLoading, error: locationError } = useUserLocation();

  // Local state
  const [mode] = useState<LocationSelectionMode>(routeMode || "destination");
  const [searchQuery, setSearchQuery] = useState(EMPTY_STRING);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [recentLocations, setRecentLocations] = useState<SavedLocation[]>([]);
  const [favoriteLocations, setFavoriteLocations] = useState<SavedLocation[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Mode configuration
  const modeConfig = ModeConfig[mode];

  // ============================================================================
  // DATA LOADING
  // ============================================================================

  const loadSavedLocations = useCallback(async () => {
    const [recent, favorites] = await Promise.all([
      getRecentLocations(),
      getFavoriteLocations(),
    ]);
    setRecentLocations(recent);
    setFavoriteLocations(favorites);
  }, []);

  useEffect(() => {
    loadSavedLocations();
  }, [loadSavedLocations]);

  // ============================================================================
  // SEARCH HANDLER
  // ============================================================================

  const searchAddress = useCallback(async (query: string) => {
    // Don't search if query is too short
    if (!query.trim() || query.trim().length < MIN_SEARCH_CHARS) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    try {
      const result = await forwardGeocode(query);
      // Only set results if query still matches (prevents stale results)
      if (searchQuery === query) {
        setSearchResults([{ ...result, isSearchResult: true }]);
      }
    } catch {
      // Silently handle search errors - don't show alert
      // User will see empty results or can try again
      if (searchQuery === query) {
        setSearchResults([]);
      }
    } finally {
      if (searchQuery === query) {
        setIsSearching(false);
      }
    }
  }, [searchQuery]);

  // Debounced search effect
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    // Don't search if query is too short
    if (searchQuery.trim().length < MIN_SEARCH_CHARS) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const timeoutId = setTimeout(() => {
      searchAddress(searchQuery);
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, searchAddress]);

  // ============================================================================
  // LOCATION SELECTION HANDLERS
  // ============================================================================

  const handleSelectLocation = useCallback(
    async (location: GeocodeResult | SavedLocation) => {
      const locationData: LocationAddress = {
        address: getAddressFromLocation(location),
        latitude: getLatitudeFromLocation(location),
        longitude: getLongitudeFromLocation(location),
      };

      const label = getLabelFromLocation(location);

      // Save to recent locations for both modes
      await saveToRecentLocations({
        address: locationData.address,
        latitude: locationData.latitude,
        longitude: locationData.longitude,
        label,
      });

      // Dispatch to Redux based on mode
      if (mode === "destination") {
        dispatch(setDestinationLocation(locationData));
        // Reload recent locations after saving
        const recent = await getRecentLocations();
        setRecentLocations(recent);
      } else {
        dispatch(setPickupLocation(locationData));
      }

      router.back();
    },
    [mode, dispatch, router]
  );

  const handleUseCurrentLocation = useCallback(() => {
    if (!currentLocation) return;

    const locationData: LocationAddress = {
      address: currentLocation.formatted,
      latitude: currentLocation.coordinates.lat,
      longitude: currentLocation.coordinates.lng,
    };

    if (mode === "destination") {
      dispatch(setDestinationLocation(locationData));
    } else {
      dispatch(setPickupLocation(locationData));
    }

    router.back();
  }, [currentLocation, mode, dispatch, router]);

  // ============================================================================
  // DELETE HANDLERS
  // ============================================================================

  const handleDeleteRecentLocation = useCallback(
    async (locationId: string) => {
      await removeFromRecentLocations(locationId);
      const recent = await getRecentLocations();
      setRecentLocations(recent);
    },
    []
  );

  const handleDeleteFavoriteLocation = useCallback(async (locationId: string) => {
    await removeFromFavoriteLocations(locationId);
    const favorites = await getFavoriteLocations();
    setFavoriteLocations(favorites);
  }, []);

  // ============================================================================
  // DISPLAY HELPERS
  // ============================================================================

  const getCurrentLocationDisplay = useMemo((): string => {
    if (currentLocation) return currentLocation.formatted;
    if (locationLoading) return "Mengambil lokasi...";
    if (locationError) return "Lokasi tidak tersedia";
    return "Lokasi tidak ditemukan";
  }, [currentLocation, locationLoading, locationError]);

  const getPickupDisplay = useMemo((): string => {
    if (pickupFromRedux) return pickupFromRedux.address;
    return getCurrentLocationDisplay;
  }, [pickupFromRedux, getCurrentLocationDisplay]);

  // ============================================================================
  // RENDER FUNCTIONS
  // ============================================================================

  const renderSearchResult = ({ item }: { item: SearchResult }) => (
    <TouchableOpacity
      style={styles.resultItem}
      onPress={() => handleSelectLocation(item)}
      activeOpacity={0.7}
    >
      <View style={[styles.resultIcon, { backgroundColor: LocationTypeConfig.search.bgColor }]}>
        <Ionicons name={LocationTypeConfig.search.icon as any} size={20} color={LocationTypeConfig.search.iconColor} />
      </View>
      <View style={styles.resultContent}>
        <Text style={styles.resultAddress} numberOfLines={1}>
          {item.formatted}
        </Text>
        <Text style={styles.resultDetail}>
          {[item.city, item.state].filter(Boolean).join(", ")}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderRecentLocation = ({ item }: { item: SavedLocation }) => (
    <TouchableOpacity
      style={styles.resultItem}
      onPress={() => handleSelectLocation(item)}
      activeOpacity={0.7}
    >
      <View style={[styles.resultIcon, { backgroundColor: LocationTypeConfig.recent.bgColor }]}>
        <Ionicons name={LocationTypeConfig.recent.icon as any} size={20} color={LocationTypeConfig.recent.iconColor} />
      </View>
      <View style={styles.resultContent}>
        <Text style={styles.resultAddress} numberOfLines={1}>
          {item.label || item.address}
        </Text>
        <Text style={styles.resultDetail} numberOfLines={1}>
          {item.address}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() => handleDeleteRecentLocation(item.id)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons name="trash-outline" size={18} color="#9CA3AF" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderFavoriteLocation = ({ item }: { item: SavedLocation }) => (
    <TouchableOpacity
      style={styles.resultItem}
      onPress={() => handleSelectLocation(item)}
      activeOpacity={0.7}
    >
      <View style={[styles.resultIcon, { backgroundColor: LocationTypeConfig.favorite.bgColor }]}>
        <Ionicons name={LocationTypeConfig.favorite.icon as any} size={20} color={LocationTypeConfig.favorite.iconColor} />
      </View>
      <View style={styles.resultContent}>
        <Text style={styles.resultAddress} numberOfLines={1}>
          {item.label}
        </Text>
        <Text style={styles.resultDetail} numberOfLines={1}>
          {item.address}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() => handleDeleteFavoriteLocation(item.id)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons name="trash-outline" size={18} color="#9CA3AF" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={["top"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#1A1A2E" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{modeConfig.title}</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Search Input */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputWrapper}>
            <Ionicons name="search" size={20} color="#9CA3AF" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Cari alamat atau lokasi..."
              placeholderTextColor="#9CA3AF"
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
              returnKeyType="search"
              onSubmitEditing={() => searchQuery && searchAddress(searchQuery)}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery(EMPTY_STRING)}>
                <Ionicons name="close-circle" size={20} color="#9CA3AF" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Location Info Card */}
        <View style={styles.pickupInfo}>
          <View style={styles.pickupRow}>
            <View style={styles.pickupIconWrapper}>
              <View style={[styles.pickupDot, { backgroundColor: "#0F9D58" }]} />
              <View style={styles.pickupLine} />
              <View style={[styles.pickupDot, { backgroundColor: "#EF4444" }]} />
            </View>
            <View style={styles.pickupContent}>
              <View style={styles.pickupItem}>
                <Text style={styles.pickupLabel}>Dari</Text>
                <Text style={styles.pickupAddress} numberOfLines={1}>
                  {getPickupDisplay}
                </Text>
              </View>
              {mode === "destination" && (
                <View style={styles.pickupItem}>
                  <Text style={styles.pickupLabel}>Ke</Text>
                  <Text
                    style={[
                      styles.pickupAddress,
                      { color: searchQuery ? "#0F9D58" : "#9CA3AF" },
                    ]}
                  >
                    {searchQuery ? "Ketik untuk mencari..." : "Pilih tujuan"}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Content Area */}
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Use Current Location Button - Available for both modes */}
          <TouchableOpacity
            style={styles.useCurrentLocationBtn}
            onPress={handleUseCurrentLocation}
            disabled={locationLoading}
            activeOpacity={0.7}
          >
            <View
              style={[
                styles.useCurrentLocationIcon,
                { backgroundColor: LocationTypeConfig.currentLocation.bgColor },
              ]}
            >
              <Ionicons
                name={LocationTypeConfig.currentLocation.icon as any}
                size={20}
                color={LocationTypeConfig.currentLocation.iconColor}
              />
            </View>
            <View style={styles.useCurrentLocationContent}>
              <Text style={styles.useCurrentLocationTitle}>
                {modeConfig.useCurrentLocationTitle}
              </Text>
              <Text style={styles.useCurrentLocationSubtitle} numberOfLines={1}>
                {currentLocation?.formatted || "Mengambil lokasi..."}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>

          {/* Search Results */}
          {isSearching && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#0F9D58" />
              <Text style={styles.loadingText}>Mencari...</Text>
            </View>
          )}

          {searchResults.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Hasil Pencarian</Text>
              <FlatList
                data={searchResults}
                keyExtractor={(_item, index) => `search-${index}`}
                renderItem={renderSearchResult}
                scrollEnabled={false}
              />
            </View>
          )}

          {/* Favorite Locations */}
          {favoriteLocations.length > 0 && !searchQuery && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Lokasi Tersimpan</Text>
              <FlatList
                data={favoriteLocations}
                keyExtractor={(_item, index) => `favorite-${index}`}
                renderItem={renderFavoriteLocation}
                scrollEnabled={false}
              />
            </View>
          )}

          {/* Recent Locations */}
          {recentLocations.length > 0 && !searchQuery && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Lokasi Terbaru</Text>
              <FlatList
                data={recentLocations}
                keyExtractor={(_item, index) => `recent-${index}`}
                renderItem={renderRecentLocation}
                scrollEnabled={false}
              />
            </View>
          )}

          {/* Empty State */}
          {!searchQuery && !isSearching && recentLocations.length === 0 && favoriteLocations.length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons name="location-outline" size={48} color="#D1D5DB" />
              <Text style={styles.emptyStateText}>Belum ada lokasi yang dipilih</Text>
              <Text style={styles.emptyStateSubtext}>{modeConfig.emptyStateText}</Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
    </View>
  );
}

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F0FAF4",
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1A1A2E",
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "white",
  },
  searchInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#1A1A2E",
    padding: 0,
  },
  pickupInfo: {
    backgroundColor: "white",
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  pickupRow: {
    flexDirection: "row",
  },
  pickupIconWrapper: {
    width: 24,
    alignItems: "center",
    marginRight: 12,
  },
  pickupDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  pickupLine: {
    width: 2,
    height: 30,
    backgroundColor: "#D1D5DB",
    marginVertical: 4,
  },
  pickupContent: {
    flex: 1,
  },
  pickupItem: {
    marginVertical: 2,
  },
  pickupLabel: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "600",
    marginBottom: 2,
  },
  pickupAddress: {
    fontSize: 14,
    color: "#1A1A2E",
    fontWeight: "500",
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingVertical: 16,
  },
  useCurrentLocationBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    marginHorizontal: 16,
    padding: 14,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  useCurrentLocationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  useCurrentLocationContent: {
    flex: 1,
  },
  useCurrentLocationTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A2E",
    marginBottom: 2,
  },
  useCurrentLocationSubtitle: {
    fontSize: 12,
    color: "#6B7280",
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#6B7280",
    marginHorizontal: 20,
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  resultItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    marginHorizontal: 16,
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
  },
  resultIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  resultContent: {
    flex: 1,
  },
  resultAddress: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A2E",
    marginBottom: 2,
  },
  resultDetail: {
    fontSize: 12,
    color: "#6B7280",
  },
  deleteBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 14,
    color: "#6B7280",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#6B7280",
    marginTop: 12,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: "#9CA3AF",
    marginTop: 4,
    textAlign: "center",
  },
});
