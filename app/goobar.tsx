import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Animated, Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

import { selectDestinationLocation, selectPickupLocation } from "@/features/location/store/location.selectors";
import { RootState } from "@/redux/index";
import { selectItemDetail } from "@/redux/slices/goobarSlice";

// ─── Types ───────────────────────────────────────────────────────────────────

interface Driver {
  id: string;
  name: string;
  vehicle: string;
  plateNumber: string;
  rating: number;
  distance: string;
  photo: string;
}

// ─── Mock Drivers Data ───────────────────────────────────────────────────────

const MOCK_DRIVERS: Driver[] = [
  {
    id: "d1",
    name: "Budi Santoso",
    vehicle: "Motor Pickup",
    plateNumber: "B 1234 XYZ",
    rating: 4.8,
    distance: "1.2 km",
    photo: "👨‍🦱",
  },
  {
    id: "d2",
    name: "Ahmad Hidayat",
    vehicle: "Motor Pickup",
    plateNumber: "B 5678 ABC",
    rating: 4.9,
    distance: "1.5 km",
    photo: "👨",
  },
  {
    id: "d3",
    name: "Dedi Kurniawan",
    vehicle: "Motor Pickup",
    plateNumber: "B 9012 DEF",
    rating: 4.7,
    distance: "2.0 km",
    photo: "👨‍🦰",
  },
];

// ─── Colors ───────────────────────────────────────────────────────────────────

const Colors = {
  primary: "#6366F1",
  primaryDark: "#4F46E5",
  primaryLight: "#E0E7FF",
  primaryMuted: "#EEF2FF",
  white: "#FFFFFF",
  background: "#F8FAFC",
  text: "#1E293B",
  textSecondary: "#64748B",
  textMuted: "#94A3B8",
  border: "#E2E8F0",
  success: "#10B981",
  successLight: "#D1FAE5",
  warning: "#EAB308",
  warningLight: "#FEF9C3",
  warningDark: "#CA8A04",
  danger: "#EF4444",
  cardBg: "#FFFFFF",
};

// ─── Hardcoded Data ────────────────────────────────────────────────────────────

const HARDCODED_FARE = {
  base: "Rp 5.000",
  weight: "Rp 2.000",
  total: "Rp 15.000",
  distanceKm: 5.2,
  estimatedTime: "25 menit",
};

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function Goobar() {
  const router = useRouter();

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  // Redux - Location from store
  const pickupLocation = useSelector((state: RootState) => selectPickupLocation(state));
  const destinationLocation = useSelector((state: RootState) => selectDestinationLocation(state));

  // Redux - Item Detail from store
  const itemDetail = useSelector(selectItemDetail);
  const { itemName, itemWeight } = itemDetail;

  // Driver search state
  const [isSearchingDriver, setIsSearchingDriver] = useState(false);
  const [searchingProgress, setSearchingProgress] = useState(0);
  const [foundDriver, setFoundDriver] = useState<Driver | null>(null);

  // Computed location text with fallbacks
  const pickupText = pickupLocation?.address || "Pilih lokasi jemput";
  const destinationText = destinationLocation?.address || "Pilih tujuan";

  // Find nearest driver (mock logic - sorts by distance)
  const findNearestDriver = (): Promise<Driver> => {
    return new Promise((resolve) => {
      // Simulate network delay (1-2 seconds)
      setTimeout(() => {
        // Sort by distance and pick the nearest
        const sortedDrivers = [...MOCK_DRIVERS].sort((a, b) => {
          const distA = parseFloat(a.distance);
          const distB = parseFloat(b.distance);
          return distA - distB;
        });
        resolve(sortedDrivers[0]);
      }, 1500);
    });
  };

  // Handle searching driver animation
  useEffect(() => {
    if (isSearchingDriver) {
      // Animate progress
      const interval = setInterval(() => {
        setSearchingProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 10;
        });
      }, 150);

      return () => clearInterval(interval);
    } else {
      setSearchingProgress(0);
    }
  }, [isSearchingDriver]);

  // Handle pesan sekarang press
  const handlePesanSekarang = async () => {
    // Start searching animation
    setIsSearchingDriver(true);
    setFoundDriver(null);

    try {
      // Find nearest driver
      const driver = await findNearestDriver();
      setFoundDriver(driver);
    } catch (error) {
      console.log("Error finding driver:", error);
    }
  };

  // Handle cancel search
  const handleCancelSearch = () => {
    setIsSearchingDriver(false);
    setFoundDriver(null);
  };

  // Handle accept driver
  const handleAcceptDriver = () => {
    setIsSearchingDriver(false);
    // TODO: Navigate to order confirmation or tracking screen
    console.log("Driver accepted:", foundDriver);
  };

  // Handle edit detail barang press
  const handleEditDetailPress = () => {
    router.push("/home/screens/edit-item-detail");
  };

  // Animation effect
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Handle pickup location press
  const handlePickupPress = () => {
    router.push({ pathname: "/home/screens/select-location", params: { mode: "pickup" } });
  };

  // Handle destination location press
  const handleDestinationPress = () => {
    router.push({ pathname: "/home/screens/select-location", params: { mode: "destination" } });
  };

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Goobar</Text>
          <Text style={styles.headerSubtitle}>Kirim Barang Anti Ribet</Text>
        </View>

        {/* Location Card */}
        <View style={styles.locationCard}>
          <TouchableOpacity style={styles.locationRow} onPress={handlePickupPress} activeOpacity={0.7}>
            <View style={styles.locationIconWrapper}>
              <View style={[styles.locationDot, { backgroundColor: Colors.success }]} />
            </View>
            <View style={styles.locationContent}>
              <Text style={styles.locationLabel}>Jemput di</Text>
              <Text style={styles.locationAddress} numberOfLines={1}>
                {pickupText}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
          </TouchableOpacity>

          <View style={styles.locationDivider} />

          <TouchableOpacity style={styles.locationRow} onPress={handleDestinationPress} activeOpacity={0.7}>
            <View style={styles.locationIconWrapper}>
              <View style={[styles.locationDot, { backgroundColor: Colors.danger }]} />
            </View>
            <View style={styles.locationContent}>
              <Text style={styles.locationLabel}>Tujuan</Text>
              <Text style={styles.locationAddress} numberOfLines={1}>
                {destinationText}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Detail Barang Card */}
        <View style={styles.detailCard}>
          <View style={styles.detailHeader}>
            <View style={styles.detailHeaderLeft}>
              <Ionicons name="cube-outline" size={20} color={Colors.primary} />
              <Text style={styles.detailTitle}>Detail Barang</Text>
            </View>
            <TouchableOpacity onPress={handleEditDetailPress} activeOpacity={0.7}>
              <Ionicons name="pencil" size={20} color={Colors.primary} />
            </TouchableOpacity>
          </View>

          <View style={styles.detailContent}>
            <View style={styles.detailRow}>
              <View style={styles.detailLabelWrapper}>
                <Ionicons name="pricetag-outline" size={16} color={Colors.textSecondary} />
                <Text style={styles.detailLabel}>Nama</Text>
              </View>
              <Text style={styles.detailValue}>
                {itemName || "Belum diisi"}
              </Text>
            </View>

            <View style={styles.detailDivider} />

            <View style={styles.detailRow}>
              <View style={styles.detailLabelWrapper}>
                <Ionicons name="scale-outline" size={16} color={Colors.textSecondary} />
                <Text style={styles.detailLabel}>Berat</Text>
              </View>
              <Text style={styles.detailValue}>
                {itemWeight ? `${itemWeight} kg` : "Belum diisi"}
              </Text>
            </View>
          </View>
        </View>

        {/* Fare Card */}
        <View style={styles.fareCard}>
          <View style={styles.fareHeader}>
            <Ionicons name="wallet-outline" size={20} color={Colors.primary} />
            <Text style={styles.fareTitle}>Estimasi Biaya</Text>
          </View>

          <View style={styles.fareInfo}>
            <View style={styles.fareRow}>
              <Text style={styles.fareLabel}>Biaya Pengiriman</Text>
              <Text style={styles.fareValue}>{HARDCODED_FARE.base}</Text>
            </View>

            <View style={styles.fareRow}>
              <Text style={styles.fareLabel}>Biaya Layanan</Text>
              <Text style={styles.fareValue}>{HARDCODED_FARE.weight}</Text>
            </View>

            <View style={styles.fareDivider} />

            <View style={styles.fareTotalRow}>
              <View>
                <Text style={styles.fareTotalLabel}>Total Estimasi</Text>
                <Text style={styles.fareTimeText}>{HARDCODED_FARE.estimatedTime}</Text>
              </View>
              <Text style={styles.fareTotalValue}>{HARDCODED_FARE.total}</Text>
            </View>
          </View>
        </View>
      </Animated.View>

      {/* Bottom Action */}
      <View style={styles.bottomAction}>
        <TouchableOpacity style={styles.orderBtn} onPress={handlePesanSekarang} activeOpacity={0.8}>
          <Ionicons name="cube-outline" size={22} color={Colors.white} />
          <Text style={styles.orderBtnText}>Pesan Sekarang</Text>
          <Ionicons name="arrow-forward" size={20} color={Colors.white} />
        </TouchableOpacity>
      </View>

      {/* Driver Search Modal */}
      <Modal visible={isSearchingDriver} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {!foundDriver ? (
              <>
              {/* Searching Animation */}
              <View style={styles.searchingContainer}>
                <View style={styles.searchIconWrapper}>
                  <Ionicons name="car" size={48} color={Colors.primary} />
                </View>
                <Text style={styles.searchingTitle}>Mencari Driver...</Text>
                <Text style={styles.searchingSubtitle}>
                  Mohon tunggu, kami sedang mencari driver terdekat
                </Text>

                {/* Progress Bar */}
                <View style={styles.progressBarContainer}>
                  <View style={[styles.progressBar, { width: `${searchingProgress}%` }]} />
                </View>
                <Text style={styles.progressText}>{searchingProgress}%</Text>
              </View>

              {/* Cancel Button */}
              <TouchableOpacity style={styles.cancelBtn} onPress={handleCancelSearch}>
                <Text style={styles.cancelBtnText}>Batal</Text>
              </TouchableOpacity>
              </>
            ) : (
              <>
              {/* Driver Found */}
              <View style={styles.driverFoundHeader}>
                <Ionicons name="checkmark-circle" size={48} color={Colors.success} />
                <Text style={styles.driverFoundTitle}>Driver Ditemukan!</Text>
              </View>

              {/* Driver Card */}
              <View style={styles.driverCard}>
                <View style={styles.driverAvatar}>
                  <Text style={styles.driverAvatarText}>{foundDriver.photo}</Text>
                </View>
                <View style={styles.driverInfo}>
                  <Text style={styles.driverName}>{foundDriver.name}</Text>
                  <Text style={styles.driverVehicle}>{foundDriver.vehicle}</Text>
                  <Text style={styles.driverPlate}>{foundDriver.plateNumber}</Text>
                  <View style={styles.driverMeta}>
                    <Ionicons name="star" size={14} color={Colors.warning} />
                    <Text style={styles.driverRating}>{foundDriver.rating}</Text>
                    <Text style={styles.driverDistance}>• {foundDriver.distance}</Text>
                  </View>
                </View>
              </View>

              {/* Action Buttons */}
              <View style={styles.driverActions}>
                <TouchableOpacity style={styles.declineBtn} onPress={handleCancelSearch}>
                  <Text style={styles.declineBtnText}>Tolak</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.acceptBtn} onPress={handleAcceptDriver}>
                  <Text style={styles.acceptBtnText}>Terima</Text>
                </TouchableOpacity>
              </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // ─── Header ────────────────────────────────────────────────────────────────
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.primary,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: "500",
  },

  // ─── Content ───────────────────────────────────────────────────────────────
  content: {
    flex: 1,
  },

  // ─── Location Card ─────────────────────────────────────────────────────────
  locationCard: {
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: Colors.text,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  locationIconWrapper: {
    width: 28,
    alignItems: "center",
    marginRight: 12,
  },
  locationDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  locationContent: {
    flex: 1,
  },
  locationLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: "600",
    textTransform: "uppercase",
    marginBottom: 2,
  },
  locationAddress: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: "600",
  },
  locationDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 12,
    marginLeft: 40,
  },

  // ─── Detail Card ──────────────────────────────────────────────────────────────
  detailCard: {
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: Colors.text,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  detailHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  detailHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  detailTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    marginLeft: 8,
  },
  detailContent: {},
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  detailLabelWrapper: {
    flexDirection: "row",
    alignItems: "center",
  },
  detailLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: 6,
  },
  detailValue: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: "500",
  },
  detailDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 12,
  },

  // ─── Fare Card ──────────────────────────────────────────────────────────────
  fareCard: {
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: Colors.text,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  fareHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  fareTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    marginLeft: 8,
  },
  fareInfo: {},
  fareRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  fareInfoItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  fareLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: 6,
  },
  fareValue: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: "500",
  },
  fareDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 12,
  },
  fareTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  fareTotalLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
  },
  fareTotalValue: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.primary,
  },
  fareTimeText: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },

  // ─── Bottom Action ─────────────────────────────────────────────────────────
  bottomAction: {
    padding: 16,
    backgroundColor: Colors.white,
    ...Platform.select({
      ios: {
        shadowColor: Colors.text,
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  orderBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    ...Platform.select({
      ios: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  orderBtnText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: "700",
    marginHorizontal: 8,
  },

  // ─── Modal Overlay ──────────────────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 24,
    width: "100%",
    maxWidth: 340,
    alignItems: "center",
  },

  // ─── Searching State ─────────────────────────────────────────────────────────
  searchingContainer: {
    alignItems: "center",
    paddingVertical: 16,
  },
  searchIconWrapper: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  searchingTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 8,
  },
  searchingSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
    marginBottom: 24,
  },
  progressBarContainer: {
    width: "100%",
    height: 6,
    backgroundColor: Colors.border,
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressBar: {
    height: "100%",
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },
  progressText: {
    fontSize: 14,
    color: Colors.textMuted,
    fontWeight: "500",
  },
  cancelBtn: {
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cancelBtnText: {
    fontSize: 16,
    color: Colors.textSecondary,
    fontWeight: "600",
  },

  // ─── Driver Found ───────────────────────────────────────────────────────────
  driverFoundHeader: {
    alignItems: "center",
    marginBottom: 20,
  },
  driverFoundTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
    marginTop: 12,
  },
  driverCard: {
    flexDirection: "row",
    backgroundColor: Colors.background,
    borderRadius: 16,
    padding: 16,
    width: "100%",
    marginBottom: 20,
  },
  driverAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  driverAvatarText: {
    fontSize: 32,
  },
  driverInfo: {
    flex: 1,
    justifyContent: "center",
  },
  driverName: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 2,
  },
  driverVehicle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  driverPlate: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: "600",
    marginBottom: 4,
  },
  driverMeta: {
    flexDirection: "row",
    alignItems: "center",
  },
  driverRating: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: "600",
    marginLeft: 4,
    marginRight: 8,
  },
  driverDistance: {
    fontSize: 14,
    color: Colors.textMuted,
  },
  driverActions: {
    flexDirection: "row",
    width: "100%",
    gap: 12,
  },
  declineBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.danger,
    alignItems: "center",
  },
  declineBtnText: {
    fontSize: 16,
    color: Colors.danger,
    fontWeight: "600",
  },
  acceptBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.success,
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: Colors.success,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  acceptBtnText: {
    fontSize: 16,
    color: Colors.white,
    fontWeight: "700",
  },
});
