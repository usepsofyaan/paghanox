import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

// ─── Redux ────────────────────────────────────────────────────────────────────

import { selectDestinationLocation, selectPickupLocation } from "@/features/location/store/location.selectors";
import { RootState } from "@/redux/index";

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

// ─── Types ────────────────────────────────────────────────────────────────────

type BookingStatus = "idle" | "searching" | "found" | "otp";

interface DriverInfo {
  name: string;
  photo: string;
  rating: number;
  totalTrips: string;
  vehicle: string;
  vehicleNumber: string;
  phone: string;
}

interface FareInfo {
  base: string;
  distance: string;
  total: string;
  distanceKm: number;
  estimatedTime: string;
}

// ─── Hardcoded Data ────────────────────────────────────────────────────────────

const HARDCODED_DRIVER: DriverInfo = {
  name: "Budi Santoso",
  photo: "driver1",
  rating: 4.9,
  totalTrips: "1,234",
  vehicle: "Honda Beat",
  vehicleNumber: "B 1234 XYZ",
  phone: "0812-3456-7890",
};

const HARDCODED_FARE: FareInfo = {
  base: "Rp 3.500",
  distance: "Rp 4.500",
  total: "Rp 8.000",
  distanceKm: 3.0,
  estimatedTime: "12 menit",
};

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function GojperScreen() {
  const router = useRouter();

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const searchingAnim = useRef(new Animated.Value(0)).current;

  // Redux - Location from store
  const pickupLocation = useSelector((state: RootState) => selectPickupLocation(state));
  const destinationLocation = useSelector((state: RootState) => selectDestinationLocation(state));

  // Computed location text with fallbacks
  const pickupText = pickupLocation?.address || "Pilih lokasi jemput";
  const destinationText = destinationLocation?.address || "Pilih tujuan";

  // Local state
  const [status, setStatus] = useState<BookingStatus>("idle");
  const [driver] = useState<DriverInfo>(HARDCODED_DRIVER);
  const [fare] = useState<FareInfo>(HARDCODED_FARE);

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

  // Searching animation
  useEffect(() => {
    if (status === "searching") {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(searchingAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(searchingAnim, {
            toValue: 0,
            duration: 800,
            useNativeDriver: true,
          }),
        ]),
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [status]);

  // Simulate finding driver
  const handleFindDriver = () => {
    setStatus("searching");
    setTimeout(() => {
      setStatus("found");
    }, 2500);
  };

  // Handle back
  const handleBack = () => {
    if (status === "found" || status === "searching") {
      setStatus("idle");
    } else {
      router.back();
    }
  };

  // Handle pickup location press
  const handlePickupPress = () => {
    router.push({ pathname: "/home/screens/select-location", params: { mode: "pickup" } });
  };

  // Handle destination location press
  const handleDestinationPress = () => {
    router.push({ pathname: "/home/screens/select-location", params: { mode: "destination" } });
  };

  // Handle OTP confirmation
  const handleConfirmBooking = () => {
    setStatus("otp");
    setTimeout(() => {
      // In real app, this would verify OTP
      alert("Pesanan berhasil! Driver akan segera datang.");
    }, 500);
  };

  // ─── Render OTP Screen ───────────────────────────────────────────────────────

  if (status === "otp") {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.otpContainer}>
          <View style={styles.otpIcon}>
            <Ionicons name="checkmark-circle" size={80} color={Colors.success} />
          </View>
          <Text style={styles.otpTitle}>Booking Berhasil!</Text>
          <Text style={styles.otpSubtitle}>Driver dalam perjalanan ke lokasi penjemputan</Text>

          <View style={styles.otpDriverCard}>
            <View style={styles.otpDriverAvatar}>
              <Ionicons name="person" size={40} color={Colors.white} />
            </View>
            <View style={styles.otpDriverInfo}>
              <Text style={styles.otpDriverName}>{driver.name}</Text>
              <Text style={styles.otpDriverVehicle}>{driver.vehicle}</Text>
              <Text style={styles.otpDriverNumber}>{driver.vehicleNumber}</Text>
            </View>
            <TouchableOpacity style={styles.otpCallBtn}>
              <Ionicons name="call" size={24} color={Colors.primary} />
            </TouchableOpacity>
          </View>

          <View style={styles.otpInfoCard}>
            <View style={styles.otpInfoRow}>
              <Ionicons name="time-outline" size={20} color={Colors.textSecondary} />
              <Text style={styles.otpInfoText}>Estimasi tiba: {fare.estimatedTime}</Text>
            </View>
            <View style={styles.otpInfoRow}>
              <Ionicons name="cash-outline" size={20} color={Colors.textSecondary} />
              <Text style={styles.otpInfoText}>Total: {fare.total}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.cancelOtpBtn} onPress={() => setStatus("idle")}>
            <Text style={styles.cancelOtpBtnText}>Batalkan Pesanan</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ─── Render Finding Driver Screen ───────────────────────────────────────────

  if (status === "searching") {
    const scale = searchingAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 1.15],
    });

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.searchingContainer}>
          <Animated.View style={[styles.searchingIcon, { transform: [{ scale }] }]}>
            <Ionicons name="location" size={60} color={Colors.primary} />
          </Animated.View>
          <Text style={styles.searchingTitle}>Mencari Driver...</Text>
          <Text style={styles.searchingSubtitle}>Mohon tunggu sebentar, driver terdekat akan segera ditemukan</Text>

          <View style={styles.searchingRoute}>
            <View style={styles.searchingRoutePoint}>
              <View style={[styles.routeDot, { backgroundColor: Colors.success }]} />
              <Text style={styles.routeText} numberOfLines={1}>
                {pickupText}
              </Text>
            </View>
            <View style={styles.routeLine} />
            <View style={styles.searchingRoutePoint}>
              <View style={[styles.routeDot, { backgroundColor: Colors.danger }]} />
              <Text style={styles.routeText} numberOfLines={1}>
                {destinationText}
              </Text>
            </View>
          </View>

          <TouchableOpacity style={styles.cancelBtn} onPress={() => setStatus("idle")}>
            <Text style={styles.cancelBtnText}>Batalkan</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ─── Render Found Driver Screen ─────────────────────────────────────────────

  if (status === "found") {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.foundHeader}>
          <Text style={styles.headerTitle}>Driver Ditemukan!</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.foundContent}>
          {/* Driver Card */}
          <View style={styles.driverCard}>
            <View style={styles.driverAvatar}>
              <Ionicons name="person" size={50} color={Colors.white} />
            </View>
            <View style={styles.driverInfo}>
              <Text style={styles.driverName}>{driver.name}</Text>
              <View style={styles.driverRating}>
                <Ionicons name="star" size={16} color={Colors.warning} />
                <Text style={styles.ratingText}>{driver.rating}</Text>
                <Text style={styles.totalTrips}>• {driver.totalTrips} trip</Text>
              </View>
            </View>
          </View>

          {/* Vehicle Card */}
          <View style={styles.vehicleCard}>
            <View style={styles.vehicleIcon}>
              <Ionicons name="bicycle" size={40} color={Colors.primary} />
            </View>
            <View style={styles.vehicleInfo}>
              <Text style={styles.vehicleNameFound}>{driver.vehicle}</Text>
              <Text style={styles.vehicleNumber}>{driver.vehicleNumber}</Text>
            </View>
            <TouchableOpacity style={styles.callBtn}>
              <Ionicons name="call" size={24} color={Colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Route Info */}
          <View style={styles.routeCard}>
            <View style={styles.routePoint}>
              <View style={[styles.routeDot, { backgroundColor: Colors.success }]} />
              <View style={styles.routeContent}>
                <Text style={styles.routeLabel}>Jemput</Text>
                <Text style={styles.routeAddress} numberOfLines={1}>
                  {pickupText}
                </Text>
              </View>
            </View>
            <View style={styles.routeLineContainer}>
              <View style={styles.routeLine} />
              <View style={styles.distanceBadge}>
                <Text style={styles.distanceText}>{fare.distanceKm} km</Text>
              </View>
            </View>
            <View style={styles.routePoint}>
              <View style={[styles.routeDot, { backgroundColor: Colors.danger }]} />
              <View style={styles.routeContent}>
                <Text style={styles.routeLabel}>Tujuan</Text>
                <Text style={styles.routeAddress} numberOfLines={1}>
                  {destinationText}
                </Text>
              </View>
            </View>
          </View>

          {/* OTP Card */}
          <View style={styles.otpCard}>
            <Text style={styles.otpLabel}>KODE OTP</Text>
            <Text style={styles.otpCode}>1234</Text>
            <Text style={styles.otpHint}>Berikan kode ini ke driver</Text>
          </View>

          {/* Fare Summary */}
          <View style={styles.fareCard}>
            <Text style={styles.fareTitle}>Rincian Biaya</Text>
            <View style={styles.fareRow}>
              <Text style={styles.fareLabel}>Biaya dasar</Text>
              <Text style={styles.fareValue}>{fare.base}</Text>
            </View>
            <View style={styles.fareRow}>
              <Text style={styles.fareLabel}>Jarak ({fare.distanceKm} km)</Text>
              <Text style={styles.fareValue}>{fare.distance}</Text>
            </View>
            <View style={styles.fareDivider} />
            <View style={styles.fareRow}>
              <Text style={styles.fareTotalLabel}>Total</Text>
              <Text style={styles.fareTotalValue}>{fare.total}</Text>
            </View>
          </View>
        </View>

        {/* Bottom Action */}
        <View style={styles.foundBottom}>
          <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirmBooking}>
            <Ionicons name="checkmark-circle" size={24} color={Colors.white} />
            <Text style={styles.confirmBtnText}>Konfirmasi Pesanan</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ─── Render Initial Screen ───────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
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

        {/* Vehicle Options */}
        <View style={styles.vehicleOptions}>
          <Text style={styles.sectionTitle}>Pilih Tipe Kendaraan</Text>

          {/* Gojper Bike Card */}
          <TouchableOpacity style={styles.vehicleCard} activeOpacity={0.8}>
            <View style={styles.vehicleLeft}>
              <View style={styles.vehicleImageContainer}>
                <Ionicons name="bicycle" size={48} color={Colors.primary} />
              </View>
              <View style={styles.vehicleDetails}>
                <Text style={styles.vehicleName}>Gojper Bike</Text>
                <Text style={styles.vehicleCapacity}>1 orang • Helm wajib</Text>
                <Text style={styles.vehicleTime}>{fare.estimatedTime}</Text>
              </View>
            </View>
            <View style={styles.vehiclePrice}>
              <Text style={styles.priceText}>{fare.total}</Text>
              <Ionicons name="chevron-forward" size={20} color={Colors.primary} />
            </View>
          </TouchableOpacity>

          {/* Promo Banner */}
          <View style={styles.promoBanner}>
            <Ionicons name="pricetag" size={20} color={Colors.warning} />
            <Text style={styles.promoText}>Diskon 10% untuk perjalanan pertama!</Text>
          </View>
        </View>
      </Animated.View>

      {/* Bottom Action */}
      <View style={styles.bottomAction}>
        <TouchableOpacity style={styles.orderBtn} onPress={handleFindDriver}>
          <Text style={styles.orderBtnText}>Pesan Gojper</Text>
          <Ionicons name="arrow-forward" size={20} color={Colors.white} />
        </TouchableOpacity>
      </View>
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    ...Platform.select({
      ios: {
        shadowColor: Colors.text,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
  },
  historyBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryMuted,
    alignItems: "center",
    justifyContent: "center",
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

  // ─── Vehicle Options ────────────────────────────────────────────────────────
  vehicleOptions: {
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 12,
  },
  vehicleCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 2,
    borderColor: Colors.primary,
    ...Platform.select({
      ios: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  vehicleLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  vehicleImageContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  vehicleDetails: {
    flex: 1,
  },
  vehicleName: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 2,
  },
  vehicleCapacity: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  vehicleTime: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: "600",
  },
  vehiclePrice: {
    flexDirection: "row",
    alignItems: "center",
  },
  priceText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.primary,
    marginRight: 4,
  },

  // ─── Promo Banner ─────────────────────────────────────────────────────────
  promoBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF9C3",
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },
  promoText: {
    fontSize: 13,
    color: Colors.text,
    marginLeft: 8,
    fontWeight: "500",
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
    marginRight: 8,
  },

  // ─── Searching Screen ──────────────────────────────────────────────────────
  searchingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  searchingIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  searchingTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 8,
  },
  searchingSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
    marginBottom: 32,
  },
  searchingRoute: {
    width: "100%",
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: Colors.text,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  searchingRoutePoint: {
    flexDirection: "row",
    alignItems: "center",
  },
  routeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  routeText: {
    fontSize: 14,
    color: Colors.text,
    flex: 1,
  },
  routeLine: {
    width: 2,
    height: 24,
    backgroundColor: Colors.border,
    marginLeft: 5,
    marginVertical: 8,
  },
  cancelBtn: {
    marginTop: 32,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  cancelBtnText: {
    color: Colors.danger,
    fontSize: 14,
    fontWeight: "600",
  },

  // ─── Found Driver Screen ───────────────────────────────────────────────────
  foundHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    ...Platform.select({
      ios: {
        shadowColor: Colors.text,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  foundContent: {
    flex: 1,
    padding: 16,
  },
  driverCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: Colors.text,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  driverAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  driverInfo: {
    flex: 1,
  },
  driverName: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 4,
  },
  driverRating: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
    marginLeft: 4,
  },
  totalTrips: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginLeft: 4,
  },

  // ─── Route Card ────────────────────────────────────────────────────────────
  routeCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: Colors.text,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  routePoint: {
    flexDirection: "row",
    alignItems: "center",
  },
  routeContent: {
    flex: 1,
  },
  routeLabel: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: "600",
    marginBottom: 2,
  },
  routeAddress: {
    fontSize: 14,
    color: Colors.text,
  },
  routeLineContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 5,
    marginVertical: 8,
  },
  distanceBadge: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 12,
  },
  distanceText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: "600",
  },

  // ─── OTP Card ──────────────────────────────────────────────────────────────
  otpCard: {
    backgroundColor: Colors.successLight,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    marginBottom: 12,
  },
  otpLabel: {
    fontSize: 12,
    color: Colors.success,
    fontWeight: "700",
    letterSpacing: 1,
  },
  otpCode: {
    fontSize: 36,
    fontWeight: "800",
    color: Colors.success,
    letterSpacing: 8,
    marginVertical: 4,
  },
  otpHint: {
    fontSize: 12,
    color: Colors.textSecondary,
  },

  // ─── Fare Card ─────────────────────────────────────────────────────────────
  fareCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: Colors.text,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  fareTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 12,
  },
  fareRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  fareLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  fareValue: {
    fontSize: 14,
    color: Colors.text,
  },
  fareDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 8,
  },
  fareTotalLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
  },
  fareTotalValue: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.primary,
  },

  // ─── Vehicle Card (Found) ───────────────────────────────────────────────────
  vehicleIcon: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleNameFound: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 2,
  },
  vehicleNumber: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  callBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  // ─── Found Bottom ───────────────────────────────────────────────────────────
  foundBottom: {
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
  confirmBtn: {
    backgroundColor: Colors.success,
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    ...Platform.select({
      ios: {
        shadowColor: Colors.success,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  confirmBtnText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 8,
  },

  // ─── OTP Success Screen ────────────────────────────────────────────────────
  otpContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  otpIcon: {
    marginBottom: 16,
  },
  otpTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 8,
  },
  otpSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
    marginBottom: 32,
  },
  otpDriverCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    width: "100%",
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: Colors.text,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  otpDriverAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  otpDriverInfo: {
    flex: 1,
  },
  otpDriverName: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
  },
  otpDriverVehicle: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  otpDriverNumber: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: "600",
  },
  otpCallBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.successLight,
    alignItems: "center",
    justifyContent: "center",
  },
  otpInfoCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    width: "100%",
    marginBottom: 24,
    ...Platform.select({
      ios: {
        shadowColor: Colors.text,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  otpInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  otpInfoText: {
    fontSize: 14,
    color: Colors.text,
    marginLeft: 12,
  },
  cancelOtpBtn: {
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  cancelOtpBtnText: {
    color: Colors.danger,
    fontSize: 14,
    fontWeight: "600",
  },
});
