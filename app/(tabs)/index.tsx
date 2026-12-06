import useExplore from "@/app/explore/hooks/use-explore";
import { useUserLocation } from "@/app/home/hooks/useUserLocation";
import { selectDestinationLocation, selectPickupLocation } from "@/features/location/store/location.selectors";
import { forwardGeocode, getSimpleAddress } from "@/lib/services/geolocationService";
import { calculateRoute, estimateFare } from "@/lib/services/routeService";
import { RootState } from "@/redux/index";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Dimensions, FlatList, Image, ImageSourcePropType, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

const { width } = Dimensions.get("window");

type Role = "buyer" | "seller" | "courier";
type IoniconName = React.ComponentProps<typeof Ionicons>["name"];

type MenuItem = {
  id: string;
  title: string;
  icon: ImageSourcePropType;
  color: string;
  bg: string;
  route: string;
};

type FeedItem = {
  id: string;
  title: string;
  subtitle: string;
  icon: IoniconName;
  tag: string;
  tagColor: string;
};

export default function HomeScreen() {
  const router = useRouter();
  const user = useSelector((state: RootState) => state.auth.user);
  const pickupFromRedux = useSelector(selectPickupLocation);
  const destinationFromRedux = useSelector(selectDestinationLocation);

  const role: Role = "buyer";

  // Search modal state
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch all products from explore
  const { data: products } = useExplore("Semua");

  // Use custom hook untuk location
  const { location, loading: locationLoading, error: locationError, refetch: refetchLocation } = useUserLocation();

  // Local state for full geocode data
  const [pickupFull, setPickupFull] = useState<string>("");
  const [destinationFull, setDestinationFull] = useState<string>("");
  const [routeDistance, setRouteDistance] = useState<string>("");
  const [estimatedPrice, setEstimatedPrice] = useState<string>("");

  // Saldo state
  const saldo = user?.saldo ?? 850000; // ambil dari Redux / Firestore
  const [saldoVisible, setSaldoVisible] = useState(false);
  const formatRupiah = (amount: number) => "Rp " + amount.toLocaleString("id-ID", { minimumFractionDigits: 0 });

  // Get display address
  const displayAddress = location ? getSimpleAddress(location) : "Mengambil lokasi...";

  // Fetch full address when pickup changes
  useEffect(() => {
    const fetchPickupAddress = async () => {
      if (pickupFromRedux) {
        setPickupFull(pickupFromRedux.address);
      } else if (location) {
        setPickupFull(location.formatted);
      }
    };
    fetchPickupAddress();
  }, [pickupFromRedux, location]);

  // Fetch destination and calculate route when both locations are set
  useEffect(() => {
    const fetchRoute = async () => {
      if (destinationFromRedux && pickupFromRedux) {
        try {
          const pickupGeocode = await forwardGeocode(pickupFromRedux.address);
          const destGeocode = await forwardGeocode(destinationFromRedux.address);
          const route = calculateRoute(pickupGeocode, destGeocode);
          const fare = estimateFare(route.distance, "goobar");
          setRouteDistance(route.distanceFormatted);
          setEstimatedPrice(fare.formattedTotal);
        } catch (error) {
          console.error("[Home] Error calculating route:", error);
        }
      } else {
        setRouteDistance("");
        setEstimatedPrice("");
      }
    };
    fetchRoute();
  }, [destinationFromRedux, pickupFromRedux]);

  const handlePickupPress = () => {
    router.push({ pathname: "/home/screens/select-location", params: { mode: "pickup" } });
  };

  const handleDestinationPress = () => {
    router.push({ pathname: "/home/screens/select-location", params: { mode: "destination" } });
  };

  const handleServiceSelection = () => {
    router.push("/home/screens/select-service");
  };

  const handleMenuPress = (menuId: string) => {
    // Navigate to specific menu service
    console.log(`Menu pressed: ${menuId}`);
  };

  // Search handlers
  const handleSearchPress = () => {
    setIsSearchVisible(true);
  };

  const handleSearchClose = () => {
    setIsSearchVisible(false);
    setSearchQuery("");
  };

  const handleSearchItemPress = (route: string) => {
    handleSearchClose();
    if (route) {
      router.push(route);
    }
  };

  // Animated values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const quickMenus: MenuItem[] = [
    { id: "goobar", title: "Antau", icon: require("../../assets/images/services/antau-baghang.png"), color: "#1a1d7a", bg: "#7c7cde", route: "/goobar" },
    { id: "jasaku", title: "Jaso Awak", icon: require("../../assets/images/services/jaso-awak.png"), color: "#CA8A04", bg: "#FEF9C3", route: "/jasaku" },
    { id: "foodper", title: "Lapao", icon: require("../../assets/images/services/lapao-poghut.png"), color: "#BE123C", bg: "#FFE4E6", route: "/foodper" },
    { id: "gojper", title: "Poi Kamano", icon: require("../../assets/images/services/poi-kamano.png"), color: "#6366F1", bg: "#E0E7FF", route: "/gojper" },
  ];

  // Search logic for menu services
  const filteredMenus = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase();
    return quickMenus.filter((menu) => menu.title.toLowerCase().includes(query) || menu.id.toLowerCase().includes(query));
  }, [searchQuery, quickMenus]);

  // Search logic for products from explore
  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim() || !products) return [];
    const query = searchQuery.toLowerCase();
    return products.filter((product) => product.name.toLowerCase().includes(query) || product.category.toLowerCase().includes(query));
  }, [searchQuery, products]);

  const isSearching = searchQuery.length > 0;

  const feedData: FeedItem[] = useMemo(() => {
    if (role === "buyer") {
      return [
        {
          id: "1",
          title: "Produk Terlaris Hari Ini",
          subtitle: "Temukan pilihan terbaik dengan harga spesial",
          icon: "flame-outline",
          tag: "🔥 Trending",
          tagColor: "#FF6B35",
        },
        {
          id: "2",
          title: "Promo Gratis Ongkir",
          subtitle: "Berlaku untuk pembelian min. Rp50.000",
          icon: "bicycle-outline",
          tag: "🚚 Gratis Ongkir",
          tagColor: "#EAB308",
        },
        {
          id: "3",
          title: "Produk Baru Untuk Anda",
          subtitle: "Rekomendasi khusus berdasarkan minat kamu",
          icon: "sparkles-outline",
          tag: "✨ Baru",
          tagColor: "#6366F1",
        },
      ];
    }
    if (role === "seller") {
      return [
        {
          id: "1",
          title: "3 Pesanan Perlu Diproses",
          subtitle: "Segera konfirmasi agar pembeli tidak menunggu",
          icon: "alert-circle-outline",
          tag: "⚡ Segera",
          tagColor: "#FF6B35",
        },
        {
          id: "2",
          title: "Penjualan Naik 20%",
          subtitle: "Performa toko kamu meningkat hari ini",
          icon: "trending-up-outline",
          tag: "📈 Naik",
          tagColor: "#EAB308",
        },
      ];
    }
    return [
      {
        id: "1",
        title: "2 Order Siap Diantar",
        subtitle: "Lokasi terdekat ada di Jl. Sudirman No. 12",
        icon: "navigate-outline",
        tag: "📍 Terdekat",
        tagColor: "#6366F1",
      },
      {
        id: "2",
        title: "Target Hampir Tercapai",
        subtitle: "Tinggal 3 pengiriman lagi untuk bonus harian",
        icon: "trophy-outline",
        tag: "🏆 Target",
        tagColor: "#CA8A04",
      },
    ];
  }, [role]);

  const firstName = (user?.namaLengkap || "Pengguna").split(" ")[0];

  const getShortAddress = (address: string): string => {
    const parts = address.split(",");
    return parts[0] || address;
  };

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView style={styles.container} edges={["top"]}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
          {/* ===== HEADER ===== */}
          <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <View style={styles.headerTop}>
              <View style={styles.avatarContainer}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{firstName.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={styles.onlineDot} />
              </View>

              <View style={styles.greetingBlock}>
                <Text style={styles.greeting}>Halo, selamat datang 👋</Text>
                <Text style={styles.userName}>{firstName}</Text>
              </View>

              <View style={styles.headerActions}>
                <TouchableOpacity style={styles.actionBtn}>
                  <Ionicons name="notifications-outline" size={22} color="#1A1A2E" />
                  <View style={styles.notifBadge} />
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionBtn, { marginLeft: 10 }]} onPress={handleSearchPress}>
                  <Ionicons name="search-outline" size={22} color="#1A1A2E" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Location Selection Card */}
            <TouchableOpacity style={styles.locationCard} onPress={handlePickupPress} activeOpacity={0.7}>
              {/* Pickup Row */}
              <TouchableOpacity style={styles.locationRow} onPress={handlePickupPress} activeOpacity={0.7}>
                <View style={styles.locationIconWrapper}>
                  <View style={[styles.locationDot, { backgroundColor: "#6366F1" }]} />
                </View>
                <View style={styles.locationContent}>
                  <Text style={styles.locationLabel}>Pickup</Text>
                  <Text style={styles.locationAddress} numberOfLines={1}>
                    {pickupFromRedux ? getShortAddress(pickupFromRedux.address) : locationError ? "Lokasi tidak tersedia" : getShortAddress(displayAddress)}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
              </TouchableOpacity>

              {/* Divider */}
              <View style={styles.locationDivider} />

              {/* Destination Row */}
              <TouchableOpacity style={styles.locationRow} onPress={handleDestinationPress} activeOpacity={0.7}>
                <View style={styles.locationIconWrapper}>
                  <View style={[styles.locationDot, { backgroundColor: "#EF4444" }]} />
                </View>
                <View style={styles.locationContent}>
                  <Text style={styles.locationLabel}>Tujuan</Text>
                  <Text style={[styles.locationAddress, !destinationFromRedux && styles.locationPlaceholder]}>{destinationFromRedux ? getShortAddress(destinationFromRedux.address) : "Pilih tujuan"}</Text>
                </View>
                <Ionicons name="add-circle-outline" size={22} color="#6366F1" />
              </TouchableOpacity>

              {/* Route Info (shown when both locations selected) */}
              {destinationFromRedux && routeDistance && (
                <View style={styles.routeInfo}>
                  <View style={styles.routeInfoItem}>
                    <Ionicons name="location-outline" size={14} color="#6366F1" />
                    <Text style={styles.routeInfoText}>{routeDistance}</Text>
                  </View>
                  <View style={styles.routeInfoDivider} />
                  <View style={styles.routeInfoItem}>
                    <Ionicons name="wallet-outline" size={14} color="#6366F1" />
                    <Text style={styles.routeInfoText}>Mulai {estimatedPrice}</Text>
                  </View>
                </View>
              )}
            </TouchableOpacity>
          </Animated.View>

          {/* ===== LOCATION CONFIRMATION BUTTON ===== */}
          {destinationFromRedux && (
            <Animated.View style={[styles.confirmButtonContainer, { opacity: fadeAnim }]}>
              <TouchableOpacity style={styles.confirmButton} onPress={handleServiceSelection} activeOpacity={0.8}>
                <Text style={styles.confirmButtonText}>Pilih Layanan</Text>
                <Ionicons name="arrow-forward" size={20} color="white" />
              </TouchableOpacity>
            </Animated.View>
          )}

          {/* ===== SALDO CARD ===== */}
          <Animated.View style={[styles.saldoCard, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
            {/* Decorative circles */}
            <View style={styles.saldoCircle1} />
            <View style={styles.saldoCircle2} />

            {/* Top Row */}
            <View style={styles.saldoTopRow}>
              <View style={styles.saldoBadge}>
                <Ionicons name="wallet-outline" size={13} color="#C7D2FE" />
                <Text style={styles.saldoBadgeText}>Paghanox Pay</Text>
              </View>
              <TouchableOpacity onPress={() => setSaldoVisible(!saldoVisible)} style={styles.eyeBtn}>
                <Ionicons name={saldoVisible ? "eye-outline" : "eye-off-outline"} size={18} color="rgba(255,255,255,0.85)" />
              </TouchableOpacity>
            </View>

            {/* Saldo Amount */}
            <Text style={styles.saldoLabel}>Saldo Kamu</Text>
            <Text style={styles.saldoAmount}>{saldoVisible ? formatRupiah(saldo) : "Rp ••••••••"}</Text>

            {/* Divider */}
            <View style={styles.saldoLine} />

            {/* Bottom Row: Stats + Actions */}
            <View style={styles.saldoBottomRow}>
              <View style={styles.saldoStats}>
                <View style={styles.saldoStatItem}>
                  <Text style={styles.saldoStatValue}>24</Text>
                  <Text style={styles.saldoStatLabel}>Transaksi</Text>
                </View>
                <View style={styles.saldoStatDivider} />
                <View style={styles.saldoStatItem}>
                  <Text style={styles.saldoStatValue}>4.9 ⭐</Text>
                  <Text style={styles.saldoStatLabel}>Rating</Text>
                </View>
              </View>

              <View style={styles.saldoActions}>
                <TouchableOpacity style={styles.saldoActionBtn}>
                  <Ionicons name="add-circle-outline" size={16} color="#6366F1" />
                  <Text style={styles.saldoActionText}>Top Up</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.saldoActionBtn, { marginLeft: 8 }]}>
                  <Ionicons name="arrow-up-circle-outline" size={16} color="#6366F1" />
                  <Text style={styles.saldoActionText}>Tarik</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>

          {/* ===== QUICK MENU ===== */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Menu Utama</Text>
            <View style={styles.quickMenuGrid}>
              {quickMenus.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.quickMenuItem}
                  activeOpacity={0.75}
                  onPress={() => {
                    if (item.title === "Lapao") {
                      router.push("/foodper");
                    } else if (item.title === "Poi Kamano") {
                      router.push("/gojper");
                    } else if (item.title === "Antau") {
                      router.push("/goobar");
                    } else if (item.title === "Jaso Awak") {
                      router.push("/jasaku");
                    }
                  }}
                >
                  <View style={[styles.quickMenuIcon, { backgroundColor: item.bg }]}>
                    <Image source={item.icon} style={{ width: 50, height: 50 }} resizeMode="contain" />
                  </View>
                  <Text style={styles.quickMenuText}>{item.title}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ===== BANNER PROMO ===== */}
          <View style={{ marginTop: 8 }}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Promo Untukmu</Text>
              <TouchableOpacity>
                <Text style={styles.seeAll}>Lihat Semua →</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingLeft: 20 }}>
              <Image source={require("../../assets/images/banner1.jpeg")} style={styles.banner} />
              <Image source={require("../../assets/images/banner2.jpeg")} style={styles.banner} />
              {/* Placeholder Banner */}
              <View style={[styles.banner, styles.placeholderBanner]}>
                <Ionicons name="gift-outline" size={36} color="#6366F1" />
                <Text style={styles.placeholderText}>Promo Spesial</Text>
              </View>
            </ScrollView>
          </View>

          {/* ===== DYNAMIC FEED ===== */}
          <View style={[styles.section, { marginTop: 24 }]}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Aktivitas Terkini</Text>
              <TouchableOpacity>
                <Text style={styles.seeAll}>Selengkapnya →</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={feedData}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              renderItem={({ item, index }) => (
                <TouchableOpacity style={styles.feedCard} activeOpacity={0.85}>
                  <View style={styles.feedIconWrap}>
                    <Ionicons name={item.icon} size={22} color="#6366F1" />
                  </View>
                  <View style={styles.feedContent}>
                    <Text style={styles.feedTitle}>{item.title}</Text>
                    <Text style={styles.feedSubtitle}>{item.subtitle}</Text>
                    <View style={[styles.feedTag, { backgroundColor: item.tagColor + "18" }]}>
                      <Text style={[styles.feedTagText, { color: item.tagColor }]}>{item.tag}</Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
                </TouchableOpacity>
              )}
            />
          </View>

          {/* ===== BOTTOM CTA ===== */}
          <View style={styles.ctaContainer}>
            <TouchableOpacity style={styles.ctaButton} activeOpacity={0.85}>
              <Ionicons name="storefront-outline" size={20} color="white" style={{ marginRight: 8 }} />
              <Text style={styles.ctaText}>Jelajahi Semua Produk</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* ===== SEARCH MODAL ===== */}
        <Modal visible={isSearchVisible} animationType="slide" transparent={true} onRequestClose={handleSearchClose}>
          <View style={styles.searchModalOverlay}>
            <View style={styles.searchModalContent}>
              {/* Search Header */}
              <View style={styles.searchModalHeader}>
                <View style={styles.searchModalBar}>
                  <Ionicons name="search-outline" size={20} color="#9CA3AF" />
                  <TextInput style={styles.searchModalInput} placeholder="Cari layanan atau produk..." placeholderTextColor="#9CA3AF" value={searchQuery} onChangeText={setSearchQuery} autoFocus />
                  {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchQuery("")}>
                      <Ionicons name="close-circle" size={20} color="#9CA3AF" />
                    </TouchableOpacity>
                  )}
                </View>
                <TouchableOpacity style={styles.searchCancelBtn} onPress={handleSearchClose}>
                  <Text style={styles.searchCancelText}>Batal</Text>
                </TouchableOpacity>
              </View>

              {/* Search Results */}
              <ScrollView style={styles.searchResults} showsVerticalScrollIndicator={false}>
                {isSearching ? (
                  <View style={styles.searchResultsContainer}>
                    <Text style={styles.searchResultsTitle}>Hasil pencarian "{searchQuery}"</Text>

                    {/* Filtered Menus */}
                    {filteredMenus.length > 0 && (
                      <View style={styles.searchSection}>
                        <Text style={styles.searchSectionTitle}>Layanan</Text>
                        {filteredMenus.map((item, index) => (
                          <TouchableOpacity key={`menu-${index}`} style={styles.searchResultItem} onPress={() => handleSearchItemPress(item.route)} activeOpacity={0.75}>
                            <View style={[styles.searchResultIcon, { backgroundColor: item.bg }]}>
                              <Image source={item.icon} style={{ width: 32, height: 32 }} />
                            </View>
                            <View style={styles.searchResultContent}>
                              <Text style={styles.searchResultTitle}>{item.title}</Text>
                              <Text style={styles.searchResultSubtitle}>Layanan {item.title}</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}

                    {/* Filtered Products */}
                    {filteredProducts.length > 0 && (
                      <View style={styles.searchSection}>
                        <Text style={styles.searchSectionTitle}>Produk</Text>
                        {filteredProducts.map((product) => (
                          <TouchableOpacity key={product.id} style={styles.searchProductItem} activeOpacity={0.75}>
                            <View style={styles.searchProductImage}>
                              <Ionicons name="cube-outline" size={24} color="#6366F1" />
                            </View>
                            <View style={styles.searchResultContent}>
                              <Text style={styles.searchResultTitle}>{product.name}</Text>
                              <Text style={styles.searchResultSubtitle}>{product.category}</Text>
                            </View>
                            <View style={styles.searchProductPrice}>
                              <Text style={styles.searchProductPriceText}>Rp {product.price.toLocaleString("id-ID")}</Text>
                            </View>
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}

                    {/* Empty State */}
                    {filteredMenus.length === 0 && filteredProducts.length === 0 && (
                      <View style={styles.searchEmptyContainer}>
                        <Ionicons name="search-outline" size={50} color="#CBD5E1" />
                        <Text style={styles.searchEmptyText}>Tidak ada hasil untuk "{searchQuery}"</Text>
                        <Text style={styles.searchEmptySubtext}>Coba kata kunci lain</Text>
                      </View>
                    )}
                  </View>
                ) : (
                  <View style={styles.searchSuggestionsContainer}>
                    <Text style={styles.searchSuggestionsTitle}>Layanan Tersedia</Text>
                    {quickMenus.map((item, index) => (
                      <TouchableOpacity key={index} style={styles.searchResultItem} onPress={() => handleSearchItemPress(item.route)} activeOpacity={0.75}>
                        <View style={[styles.searchResultIcon, { backgroundColor: item.bg }]}>
                          <Image source={item.icon} style={{ width: 32, height: 32 }} />
                        </View>
                        <View style={styles.searchResultContent}>
                          <Text style={styles.searchResultTitle}>{item.title}</Text>
                          <Text style={styles.searchResultSubtitle}>Layanan {item.title}</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EEF2FF",
  },

  /* ---- HEADER ---- */
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  avatarContainer: {
    position: "relative",
    marginRight: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#6366F1",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 5,
  },
  avatarText: {
    color: "white",
    fontSize: 18,
    fontWeight: "800",
  },
  onlineDot: {
    position: "absolute",
    bottom: 1,
    right: 1,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: "#818CF8",
    borderWidth: 2,
    borderColor: "#EEF2FF",
  },
  greetingBlock: {
    flex: 1,
  },
  greeting: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "400",
  },
  userName: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0D1B2A",
    letterSpacing: -0.3,
  },
  headerActions: {
    flexDirection: "row",
  },
  actionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  notifBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#EF4444",
    borderWidth: 1.5,
    borderColor: "white",
  },

  /* ---- LOCATION CARD ---- */
  locationCard: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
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
    color: "#6B7280",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  locationAddress: {
    fontSize: 14,
    color: "#1A1A2E",
    fontWeight: "600",
  },
  locationPlaceholder: {
    color: "#9CA3AF",
    fontWeight: "400",
  },
  locationDivider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginVertical: 10,
    marginLeft: 40,
  },
  routeInfo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E0E7FF",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 12,
    marginLeft: 40,
  },
  routeInfoItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  routeInfoText: {
    fontSize: 12,
    color: "#6366F1",
    fontWeight: "600",
    marginLeft: 4,
  },
  routeInfoDivider: {
    width: 1,
    height: 16,
    backgroundColor: "#C7D2FE",
    marginHorizontal: 12,
  },

  /* ---- CONFIRM BUTTON ---- */
  confirmButtonContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  confirmButton: {
    backgroundColor: "#6366F1",
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  confirmButtonText: {
    color: "white",
    fontSize: 15,
    fontWeight: "700",
    marginRight: 8,
  },

  /* ---- SALDO CARD ---- */
  saldoCard: {
    marginHorizontal: 20,
    marginTop: 12,
    borderRadius: 24,
    backgroundColor: "#6366F1",
    padding: 20,
    overflow: "hidden",
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 10,
  },
  saldoCircle1: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(255,255,255,0.07)",
    top: -50,
    right: -30,
  },
  saldoCircle2: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.05)",
    bottom: -20,
    left: 20,
  },
  saldoTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  saldoBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 5,
  },
  saldoBadgeText: {
    color: "#C7D2FE",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  eyeBtn: {
    padding: 4,
  },
  saldoLabel: {
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
    marginBottom: 4,
    fontWeight: "500",
  },
  saldoAmount: {
    fontSize: 28,
    fontWeight: "800",
    color: "white",
    letterSpacing: -0.5,
    marginBottom: 16,
  },
  saldoLine: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.2)",
    marginBottom: 14,
  },
  saldoBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  saldoStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  saldoStatItem: {
    alignItems: "center",
  },
  saldoStatValue: {
    fontSize: 15,
    fontWeight: "800",
    color: "white",
  },
  saldoStatLabel: {
    fontSize: 11,
    color: "rgba(255,255,255,0.65)",
    marginTop: 2,
  },
  saldoStatDivider: {
    width: 1,
    height: 28,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  saldoActions: {
    flexDirection: "row",
  },
  saldoActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    gap: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  saldoActionText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#6366F1",
  },

  /* ---- SECTION ---- */
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0D1B2A",
    marginBottom: 14,
    letterSpacing: -0.2,
  },
  seeAll: {
    fontSize: 13,
    color: "#6366F1",
    fontWeight: "600",
    marginBottom: 14,
  },

  /* ---- QUICK MENU ---- */
  quickMenuGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  quickMenuItem: {
    alignItems: "center",
    width: (width - 60) / 4,
  },
  quickMenuIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  quickMenuText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#374151",
    textAlign: "center",
  },

  /* ---- BANNER ---- */
  banner: {
    width: 280,
    height: 150,
    borderRadius: 20,
    marginRight: 14,
    resizeMode: "cover",
  },
  placeholderBanner: {
    backgroundColor: "#E0E7FF",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginRight: 20,
  },
  placeholderText: {
    color: "#6366F1",
    fontWeight: "700",
    fontSize: 15,
  },

  /* ---- FEED CARDS ---- */
  feedCard: {
    backgroundColor: "white",
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  feedIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#E0E7FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  feedContent: {
    flex: 1,
  },
  feedTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0D1B2A",
    marginBottom: 3,
  },
  feedSubtitle: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 8,
    lineHeight: 17,
  },
  feedTag: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },
  feedTagText: {
    fontSize: 11,
    fontWeight: "700",
  },

  /* ---- CTA ---- */
  ctaContainer: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  ctaButton: {
    backgroundColor: "#6366F1",
    borderRadius: 18,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  ctaText: {
    color: "white",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0.2,
  },

  /* ---- SEARCH MODAL ---- */
  searchModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-start",
  },
  searchModalContent: {
    backgroundColor: "#EEF2FF",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    paddingTop: 50,
    maxHeight: "80%",
  },
  searchModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  searchModalBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  searchModalInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: "#1A1A2E",
    padding: 0,
  },
  searchCancelBtn: {
    paddingHorizontal: 4,
  },
  searchCancelText: {
    fontSize: 15,
    color: "#6366F1",
    fontWeight: "600",
  },
  searchResults: {
    maxHeight: 500,
  },
  searchResultsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  searchResultsTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#6B7280",
    marginBottom: 16,
  },
  searchEmptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  searchEmptyText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1A1A2E",
    marginTop: 16,
  },
  searchEmptySubtext: {
    fontSize: 14,
    color: "#9CA3AF",
    marginTop: 4,
  },
  searchSuggestionsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  searchSuggestionsTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#6B7280",
    marginBottom: 16,
  },
  searchResultItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  searchResultIcon: {
    width: 50,
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  searchResultContent: {
    flex: 1,
  },
  searchResultTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1A1A2E",
    marginBottom: 2,
  },
  searchResultSubtitle: {
    fontSize: 13,
    color: "#6B7280",
  },
  searchSection: {
    marginBottom: 20,
  },
  searchSectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#6366F1",
    marginBottom: 12,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  searchProductItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  searchProductImage: {
    width: 50,
    height: 50,
    borderRadius: 10,
    backgroundColor: "#E0E7FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  searchProductPrice: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  searchProductPriceText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#6366F1",
  },
});
