import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";
import { selectDestinationLocation, selectPickupLocation } from "@/features/location/store/location.selectors";
import { forwardGeocode } from "@/lib/services/geolocationService";
import { calculateRoute, estimateFare, RouteInfo } from "@/lib/services/routeService";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

type ServiceType = "goobar" | "jasaku" | "foodper" | "gojper";

interface ServiceOption {
  id: ServiceType;
  name: string;
  icon: any;
  description: string;
  estimatedTime: string;
  estimatedPrice: string;
  color: string;
  bgColor: string;
}

export default function ServiceSelectionScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "light"];

  const pickup = useSelector(selectPickupLocation);
  const destination = useSelector(selectDestinationLocation);

  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRouteData = async () => {
      if (!pickup || !destination) {
        router.back();
        return;
      }

      setIsLoading(true);
      try {
        const pickupResult = await forwardGeocode(pickup.address);
        const destResult = await forwardGeocode(destination.address);
        const route = calculateRoute(pickupResult, destResult);
        setRouteInfo(route);
      } catch (error) {
        console.error("[ServiceSelection] Error fetching route:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRouteData();
  }, [pickup, destination]);

  const services: ServiceOption[] = useMemo(() => {
    if (!routeInfo) return [];

    const goobarFare = estimateFare(routeInfo.distance, "goobar");
    const foodperFare = estimateFare(routeInfo.distance, "foodper");
    const gojperFare = estimateFare(routeInfo.distance, "gojper");
    return [
      {
        id: "goobar",
        name: "Goobar",
        icon: require("@/assets/images/goobar.png"),
        description: "Pengiriman paket & dokumen",
        estimatedTime: routeInfo.estimatedTimeFormatted,
        estimatedPrice: goobarFare.formattedTotal,
        color: "#1a1d7a",
        bgColor: "#7c7cde",
      },
      {
        id: "jasaku",
        name: "Jasaku",
        icon: require("@/assets/images/jasaku.png"),
        description: "Jasa rumah & perbaikan",
        estimatedTime: "~45 menit",
        estimatedPrice: "Harga sesuai layanan",
        color: "#CA8A04",
        bgColor: "#FEF9C3",
      },
      {
        id: "foodper",
        name: "Foodper",
        icon: require("@/assets/images/foodper.png"),
        description: "Antar makanan & minuman",
        estimatedTime: routeInfo.estimatedTimeFormatted,
        estimatedPrice: foodperFare.formattedTotal,
        color: "#BE123C",
        bgColor: "#FFE4E6",
      },
      {
        id: "gojper",
        name: "Gojper",
        icon: require("@/assets/images/gojper.png"),
        description: "Taksi & ojol",
        estimatedTime: routeInfo.estimatedTimeFormatted,
        estimatedPrice: gojperFare.formattedTotal,
        color: "#6366F1",
        bgColor: "#E0E7FF",
      },
    ];
  }, [routeInfo]);

  const handleServiceSelect = (service: ServiceType) => {
    if (service === "jasaku") {
      router.push("/jasaku");
      return;
    }
    console.log(`Selected service: ${service}`);
  };

  const getShortAddress = (address: string): string => {
    const parts = address.split(",");
    return parts[0] || address;
  };

  if (!pickup || !destination) {
    return (
      <View style={{ flex: 1 }}>
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={48} color="#EF4444" />
            <Text style={styles.errorText}>Lokasi pickup dan tujuan diperlukan</Text>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <Text style={styles.backButtonText}>Kembali</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#1A1A2E" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pilih Layanan</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.routeCard}>
        <View style={styles.routePoint}>
          <View style={[styles.routeDot, { backgroundColor: "#0F9D58" }]} />
          <View style={styles.routeContent}>
            <Text style={styles.routeLabel}>Dari</Text>
            <Text style={styles.routeAddress} numberOfLines={1}>
              {getShortAddress(pickup.address)}
            </Text>
          </View>
        </View>

        <View style={styles.routeLineContainer}>
          <View style={styles.routeLine} />
          {routeInfo && (
            <View style={styles.routeBadge}>
              <Text style={styles.routeBadgeText}>{routeInfo.distanceFormatted}</Text>
            </View>
          )}
        </View>

        <View style={styles.routePoint}>
          <View style={[styles.routeDot, { backgroundColor: "#EF4444" }]} />
          <View style={styles.routeContent}>
            <Text style={styles.routeLabel}>Ke</Text>
            <Text style={styles.routeAddress} numberOfLines={1}>
              {getShortAddress(destination.address)}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.servicesContainer}
        contentContainerStyle={styles.servicesContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Layanan Tersedia</Text>

        {services.map((service) => (
          <TouchableOpacity
            key={service.id}
            style={styles.serviceCard}
            onPress={() => handleServiceSelect(service.id)}
            activeOpacity={0.7}
          >
            <View style={styles.serviceHeader}>
              <View style={[styles.serviceIconBg, { backgroundColor: service.bgColor }]}>
                <Image source={service.icon} style={{ width: 40, height: 40 }} />
              </View>
              <View style={styles.serviceInfo}>
                <Text style={styles.serviceName}>{service.name}</Text>
                <Text style={styles.serviceDescription}>{service.description}</Text>
              </View>
            </View>

            <View style={styles.serviceFooter}>
              <View style={styles.serviceMeta}>
                <Ionicons name="time-outline" size={14} color="#6B7280" />
                <Text style={styles.serviceMetaText}>{service.estimatedTime}</Text>
              </View>
              <View style={styles.servicePrice}>
                <Text style={styles.servicePriceText}>{service.estimatedPrice}</Text>
                <Ionicons name="chevron-forward" size={16} color="#0F9D58" />
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F0FAF4",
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
  routeCard: {
    backgroundColor: "white",
    margin: 16,
    padding: 16,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  routePoint: {
    flexDirection: "row",
    alignItems: "center",
  },
  routeDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: 12,
  },
  routeContent: {
    flex: 1,
  },
  routeLabel: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "600",
    marginBottom: 2,
  },
  routeAddress: {
    fontSize: 15,
    color: "#1A1A2E",
    fontWeight: "500",
  },
  routeLineContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 6,
    paddingVertical: 8,
  },
  routeLine: {
    width: 2,
    height: 24,
    backgroundColor: "#D1D5DB",
  },
  routeBadge: {
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 8,
  },
  routeBadgeText: {
    fontSize: 11,
    color: "#0F9D58",
    fontWeight: "600",
  },
  servicesContainer: {
    flex: 1,
  },
  servicesContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1A1A2E",
    marginBottom: 12,
  },
  serviceCard: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  serviceHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  serviceIconBg: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1A1A2E",
    marginBottom: 2,
  },
  serviceDescription: {
    fontSize: 13,
    color: "#6B7280",
  },
  serviceFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  serviceMeta: {
    flexDirection: "row",
    alignItems: "center",
  },
  serviceMetaText: {
    fontSize: 13,
    color: "#6B7280",
    marginLeft: 4,
  },
  servicePrice: {
    flexDirection: "row",
    alignItems: "center",
  },
  servicePriceText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0F9D58",
    marginRight: 4,
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: "#6B7280",
    marginTop: 12,
    textAlign: "center",
  },
  backButton: {
    backgroundColor: "#0F9D58",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 20,
  },
  backButtonText: {
    color: "white",
    fontWeight: "600",
  },
});