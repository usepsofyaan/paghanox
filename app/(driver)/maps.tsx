import { useState, useEffect } from "react";
import { StyleSheet, Text, TouchableOpacity, View, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Location from "expo-location";
import { useTheme } from "@/context/ThemeContext";

interface NearbyOrder {
  id: string;
  pickup: string;
  destination: string;
  distance: string;
  fare: string;
  type: "GOOBAR" | "FOODPER" | "GOJPER";
}

// Mock nearby orders
const mockNearbyOrders: NearbyOrder[] = [
  { id: "N-001", pickup: "Jl. Sudirman No. 50", destination: "Jl. Thamrin No. 25", distance: "0.8 km", fare: "Rp 18.000", type: "GOOBAR" },
  { id: "N-002", pickup: "Jl. Gatot Subroto No. 100", destination: "Jl. HR Rasuna Said", distance: "1.2 km", fare: "Rp 25.000", type: "FOODPER" },
  { id: "N-003", pickup: "Jl. Asia Afrika", destination: "Jl. Dago", distance: "1.5 km", fare: "Rp 22.000", type: "GOJPER" },
];

const serviceIcons: Record<string, string> = {
  GOOBAR: "📦",
  FOODPER: "🍔",
  GOJPER: "🚗",
};

export default function MapsScreen() {
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [loading, setLoading] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<NearbyOrder | null>(null);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setLocationError("Izin lokasi ditolak");
        setLoading(false);
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation);
      setLocationError(null);
    } catch (error) {
      setLocationError("Tidak dapat mengambil lokasi");
    } finally {
      setLoading(false);
    }
  };

  const handleCenterLocation = async () => {
    setLoading(true);
    await requestLocationPermission();
  };

  const handleTakeOrder = (order: NearbyOrder) => {
    setSelectedOrder(order);
  };

  const handleConfirmTake = () => {
    Alert.alert(
      "Ambil Pesanan",
      `Ambil pesanan dari ${selectedOrder?.pickup}?`,
      [
        { text: "Batal", style: "cancel", onPress: () => setSelectedOrder(null) },
        {
          text: "Ambil",
          onPress: () => {
            Alert.alert("Berhasil", "Pesanan berhasil diambil!");
            setSelectedOrder(null);
          },
        },
      ]
    );
  };

  // Dynamic map background based on theme
  const mapBackground = isDark ? "#1a1f2e" : "#E5E7EB";
  const gridColor = isDark ? "#2a3040" : "#D1D5DB";

  return (
    <View style={styles.root}>
      {/* Map Placeholder */}
      <View style={styles.mapContainer}>
        {loading ? (
          <View style={[styles.loadingContainer, { backgroundColor: mapBackground }]}>
            <Text style={styles.loadingText}>📍</Text>
            <Text style={[styles.loadingLabel, { color: theme.textSecondary }]}>Mendapatkan lokasi...</Text>
          </View>
        ) : locationError ? (
          <View style={[styles.errorContainer, { backgroundColor: mapBackground }]}>
            <Text style={styles.errorIcon}>⚠️</Text>
            <Text style={styles.errorText}>{locationError}</Text>
            <TouchableOpacity style={[styles.retryButton, { backgroundColor: theme.tint }]} onPress={requestLocationPermission}>
              <Text style={styles.retryText}>Coba Lagi</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.mapPlaceholder, { backgroundColor: mapBackground }]}>
            {/* Simulated Map Grid */}
            <View style={styles.mapGrid}>
              {Array.from({ length: 16 }).map((_, i) => (
                <View key={i} style={[styles.gridCell, { borderColor: gridColor }]} />
              ))}
            </View>

            {/* Current Location Marker */}
            <View style={styles.currentLocationMarker}>
              <View style={styles.markerOuter}>
                <View style={styles.markerInner} />
              </View>
              <View style={styles.markerPulse} />
            </View>

            {/* Nearby Order Markers (Simulated) */}
            {mockNearbyOrders.map((order, index) => {
              const positions = [
                { top: "25%", left: "30%" },
                { top: "40%", left: "65%" },
                { top: "60%", left: "35%" },
              ] as const;
              return (
                <TouchableOpacity
                  key={order.id}
                  style={[styles.orderMarker, positions[index]]}
                  onPress={() => handleTakeOrder(order)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.orderMarkerIcon}>{serviceIcons[order.type]}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Map Controls */}
        <View style={[styles.mapControls, { top: insets.top + 16 }]}>
          <TouchableOpacity style={[styles.controlButton, { backgroundColor: theme.backgroundSecondary }]} onPress={handleCenterLocation} activeOpacity={0.8}>
            <Text style={styles.controlIcon}>🎯</Text>
          </TouchableOpacity>
        </View>

        {/* Location Info */}
        {location && (
          <View style={[styles.locationInfo, { bottom: selectedOrder ? 280 : 100 }]}>
            <View style={[styles.locationInfoContent, { backgroundColor: theme.backgroundSecondary }]}>
              <Text style={styles.locationIcon}>📍</Text>
              <View>
                <Text style={[styles.locationLabel, { color: theme.textSecondary }]}>Lokasi Anda</Text>
                <Text style={[styles.locationCoords, { color: theme.text }]}>
                  {location.coords.latitude.toFixed(6)}, {location.coords.longitude.toFixed(6)}
                </Text>
              </View>
            </View>
          </View>
        )}
      </View>

      {/* Nearby Orders List */}
      {!selectedOrder && (
        <View style={[styles.bottomSheet, { paddingBottom: insets.bottom + 100, backgroundColor: theme.background }]}>
          <View style={[styles.sheetHandle, { backgroundColor: theme.border }]} />
          <View style={styles.sheetHeader}>
            <Text style={[styles.sheetTitle, { color: theme.text }]}>Pesanan Terdekat</Text>
            <Text style={[styles.sheetSubtitle, { color: theme.textSecondary }]}>{mockNearbyOrders.length} pesanan dalam area</Text>
          </View>

          <View style={styles.ordersList}>
            {mockNearbyOrders.map((order) => (
              <TouchableOpacity
                key={order.id}
                style={[styles.orderCard, { backgroundColor: theme.background }]}
                onPress={() => handleTakeOrder(order)}
                activeOpacity={0.8}
              >
                <View style={styles.orderHeader}>
                  <View style={[styles.serviceTag, { backgroundColor: theme.border }]}>
                    <Text style={styles.serviceIcon}>{serviceIcons[order.type]}</Text>
                    <Text style={[styles.serviceName, { color: theme.text }]}>{order.type}</Text>
                  </View>
                  <Text style={[styles.orderDistance, { color: theme.tint }]}>{order.distance}</Text>
                </View>
                <View style={styles.orderRoute}>
                  <View style={styles.routePoint}>
                    <View style={[styles.dot, { backgroundColor: "#22C55E" }]} />
                    <Text style={[styles.routeText, { color: theme.textSecondary }]} numberOfLines={1}>{order.pickup}</Text>
                  </View>
                  <View style={[styles.routeLine, { backgroundColor: theme.border }]} />
                  <View style={styles.routePoint}>
                    <View style={[styles.dot, { backgroundColor: "#EF4444" }]} />
                    <Text style={[styles.routeText, { color: theme.textSecondary }]} numberOfLines={1}>{order.destination}</Text>
                  </View>
                </View>
                <View style={styles.orderFooter}>
                  <Text style={styles.orderFare}>{order.fare}</Text>
                  <TouchableOpacity
                    style={[styles.takeButton, { backgroundColor: theme.tint }]}
                    onPress={() => handleTakeOrder(order)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.takeButtonText}>Ambil</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Selected Order Detail */}
      {selectedOrder && (
        <View style={[styles.bottomSheet, styles.selectedSheet, { paddingBottom: insets.bottom + 20, backgroundColor: theme.backgroundSecondary }]}>
          <View style={[styles.sheetHandle, { backgroundColor: theme.border }]} />
          <View style={styles.sheetHeader}>
            <Text style={[styles.sheetTitle, { color: theme.text }]}>Detail Pesanan</Text>
            <TouchableOpacity onPress={() => setSelectedOrder(null)}>
              <Text style={[styles.closeButton, { color: theme.textMuted }]}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.detailContent}>
            <View style={[styles.detailRow, { borderBottomColor: theme.border }]}>
              <View style={styles.detailLabel}>
                <Text style={styles.detailIcon}>📦</Text>
                <Text style={[styles.detailLabelText, { color: theme.textSecondary }]}>Layanan</Text>
              </View>
              <View style={styles.detailValueRow}>
                <Text style={styles.detailIcon}>{serviceIcons[selectedOrder.type]}</Text>
                <Text style={[styles.detailValue, { color: theme.text }]}>{selectedOrder.type}</Text>
              </View>
            </View>

            <View style={[styles.detailRow, { borderBottomColor: theme.border }]}>
              <View style={styles.detailLabel}>
                <Text style={styles.detailIcon}>📍</Text>
                <Text style={[styles.detailLabelText, { color: theme.textSecondary }]}>Penjemputan</Text>
              </View>
              <Text style={[styles.detailValue, { color: theme.text }]}>{selectedOrder.pickup}</Text>
            </View>

            <View style={[styles.detailRow, { borderBottomColor: theme.border }]}>
              <View style={styles.detailLabel}>
                <Text style={styles.detailIcon}>🏁</Text>
                <Text style={[styles.detailLabelText, { color: theme.textSecondary }]}>Tujuan</Text>
              </View>
              <Text style={[styles.detailValue, { color: theme.text }]}>{selectedOrder.destination}</Text>
            </View>

            <View style={[styles.detailRow, { borderBottomColor: theme.border }]}>
              <View style={styles.detailLabel}>
                <Text style={styles.detailIcon}>📏</Text>
                <Text style={[styles.detailLabelText, { color: theme.textSecondary }]}>Jarak</Text>
              </View>
              <Text style={[styles.detailValue, { color: theme.text }]}>{selectedOrder.distance}</Text>
            </View>

            <View style={[styles.detailRow, { borderBottomColor: theme.border }]}>
              <View style={styles.detailLabel}>
                <Text style={styles.detailIcon}>💰</Text>
                <Text style={[styles.detailLabelText, { color: theme.textSecondary }]}>Fare</Text>
              </View>
              <Text style={[styles.detailValue, styles.fareValue]}>{selectedOrder.fare}</Text>
            </View>
          </View>

          <TouchableOpacity style={[styles.confirmButton, { backgroundColor: theme.tint }]} onPress={handleConfirmTake} activeOpacity={0.8}>
            <Text style={styles.confirmButtonText}>Ambil Pesanan Ini</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },

  // Map Container
  mapContainer: {
    flex: 1,
  },
  mapPlaceholder: {
    flex: 1,
    position: "relative",
  },
  mapGrid: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    flexWrap: "wrap",
  },
  gridCell: {
    width: "25%",
    height: "25%",
    borderWidth: 0.5,
  },

  // Current Location Marker
  currentLocationMarker: {
    position: "absolute",
    top: "45%",
    left: "50%",
    transform: [{ translateX: -15 }, { translateY: -15 }],
    alignItems: "center",
    justifyContent: "center",
  },
  markerOuter: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(99, 102, 241, 0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  markerInner: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#6366F1",
    borderWidth: 3,
    borderColor: "#fff",
  },
  markerPulse: {
    position: "absolute",
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(99, 102, 241, 0.2)",
  },

  // Order Marker
  orderMarker: {
    position: "absolute",
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  orderMarkerIcon: {
    fontSize: 20,
  },

  // Loading & Error States
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    fontSize: 48,
    marginBottom: 16,
  },
  loadingLabel: {
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 14,
    color: "#EF4444",
    textAlign: "center",
    marginBottom: 16,
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
  },

  // Map Controls
  mapControls: {
    position: "absolute",
    right: 16,
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  controlIcon: {
    fontSize: 20,
  },

  // Location Info
  locationInfo: {
    position: "absolute",
    left: 16,
    right: 16,
  },
  locationInfoContent: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    padding: 12,
  },
  locationIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  locationLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  locationCoords: {
    fontSize: 13,
    fontWeight: "600",
  },

  // Bottom Sheet
  bottomSheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  selectedSheet: {
    // Background set dynamically
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  sheetSubtitle: {
    fontSize: 13,
  },
  closeButton: {
    fontSize: 20,
  },

  // Orders List
  ordersList: {
    maxHeight: 300,
  },
  orderCard: {
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },
  orderHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  serviceTag: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  serviceIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  serviceName: {
    fontSize: 11,
    fontWeight: "600",
  },
  orderDistance: {
    fontSize: 12,
    fontWeight: "600",
  },

  // Order Route
  orderRoute: {
    marginBottom: 10,
  },
  routePoint: {
    flexDirection: "row",
    alignItems: "center",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  routeLine: {
    width: 2,
    height: 16,
    marginLeft: 3,
    marginVertical: 2,
  },
  routeText: {
    fontSize: 12,
    flex: 1,
  },

  // Order Footer
  orderFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  orderFare: {
    fontSize: 16,
    fontWeight: "700",
    color: "#22C55E",
  },
  takeButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
  },
  takeButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#fff",
  },

  // Detail Content
  detailContent: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  detailLabel: {
    flexDirection: "row",
    alignItems: "center",
  },
  detailIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  detailLabelText: {
    fontSize: 13,
  },
  detailValueRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  detailValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  fareValue: {
    fontSize: 18,
    color: "#22C55E",
  },

  // Confirm Button
  confirmButton: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
  },
});
