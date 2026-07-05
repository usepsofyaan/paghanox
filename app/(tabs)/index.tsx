import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Dimensions, FlatList, Image, ImageSourcePropType, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";
import { useUserLocation } from "../../hooks/useUserLocation";
import { getSimpleAddress } from "../../lib/services/geolocationService";
import { RootState } from "../../redux";

const { width } = Dimensions.get("window");

type Role = "buyer" | "seller" | "courier";
type IoniconName = React.ComponentProps<typeof Ionicons>["name"];

type MenuItem = {
  title: string;
  icon: ImageSourcePropType;
  color: string;
  bg: string;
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
  const role: Role = "buyer";

  // Use custom hook untuk location
  const { location, loading: locationLoading, error: locationError, refetch: refetchLocation } = useUserLocation();

  // Saldo state
  const saldo = user?.saldo ?? 850000; // ambil dari Redux / Firestore
  const [saldoVisible, setSaldoVisible] = useState(false);
  const formatRupiah = (amount: number) => "Rp " + amount.toLocaleString("id-ID", { minimumFractionDigits: 0 });

  // Get display address
  const displayAddress = location ? getSimpleAddress(location) : "Mengambil lokasi...";

  const handleAlamatChange = () => {
    // TODO: navigate ke halaman pemilihan alamat dengan refetch option
    console.log("Navigasi ke pemilihan alamat");
    // Setelah user memilih alamat, panggil: refetchLocation();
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
    { title: "Goobar", icon: require("../../assets/images/goobar.png"), color: "#1a1d7a", bg: "#7c7cde" },
    { title: "Jasaku", icon: require("../../assets/images/jasaku.png"), color: "#B45309", bg: "#FEF3C7" },
    { title: "Foodper", icon: require("../../assets/images/foodper.png"), color: "#BE123C", bg: "#FFE4E6" },
    { title: "Gojper", icon: require("../../assets/images/gojper.png"), color: "#1D4ED8", bg: "#DBEAFE" },
  ];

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
          tagColor: "#0F9D58",
        },
        {
          id: "3",
          title: "Produk Baru Untuk Anda",
          subtitle: "Rekomendasi khusus berdasarkan minat kamu",
          icon: "sparkles-outline",
          tag: "✨ Baru",
          tagColor: "#6C47FF",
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
          tagColor: "#0F9D58",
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
        tagColor: "#1D4ED8",
      },
      {
        id: "2",
        title: "Target Hampir Tercapai",
        subtitle: "Tinggal 3 pengiriman lagi untuk bonus harian",
        icon: "trophy-outline",
        tag: "🏆 Target",
        tagColor: "#B45309",
      },
    ];
  }, [role]);

  const firstName = (user?.namaLengkap || "Pengguna").split(" ")[0];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F0FAF4" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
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
              <TouchableOpacity style={[styles.actionBtn, { marginLeft: 10 }]}>
                <Ionicons name="search-outline" size={22} color="#1A1A2E" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Search Bar */}
          <TouchableOpacity style={styles.addressLabelContainer} onPress={handleAlamatChange} activeOpacity={0.7} disabled={locationLoading}>
            <Ionicons name="location-outline" size={16} color="#0F9D58" />
            <Text style={styles.addressLabel}>Alamat Dipilih :</Text>
            <Text style={[styles.addressValue, locationError && styles.addressError]}>{locationError ? locationError.message : displayAddress}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.searchBar} activeOpacity={0.8}>
            <Ionicons name="search-outline" size={18} color="#9CA3AF" />
            <Text style={styles.searchPlaceholder}>Cari produk, toko, kurir...</Text>
            <View style={styles.searchFilter}>
              <Ionicons name="options-outline" size={16} color="#0F9D58" />
            </View>
          </TouchableOpacity>
        </Animated.View>

        {/* ===== SALDO CARD ===== */}
        <Animated.View style={[styles.saldoCard, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
          {/* Decorative circles */}
          <View style={styles.saldoCircle1} />
          <View style={styles.saldoCircle2} />

          {/* Top Row */}
          <View style={styles.saldoTopRow}>
            <View style={styles.saldoBadge}>
              <Ionicons name="wallet-outline" size={13} color="#A7F3D0" />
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
                <Ionicons name="add-circle-outline" size={16} color="#0F9D58" />
                <Text style={styles.saldoActionText}>Top Up</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.saldoActionBtn, { marginLeft: 8 }]}>
                <Ionicons name="arrow-up-circle-outline" size={16} color="#0F9D58" />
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
                  if (item.title === "Foodper") {
                    router.push("/foodper");
                  }
                }}
              >
                <View style={[styles.quickMenuIcon, { backgroundColor: item.bg }]}>
                  <Image source={item.icon} style={{ width: 50, height: 50 }} />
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
              <Ionicons name="gift-outline" size={36} color="#0F9D58" />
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
                  <Ionicons name={item.icon} size={22} color="#0F9D58" />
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F0FAF4",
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
    backgroundColor: "#0F9D58",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0F9D58",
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
    backgroundColor: "#34D399",
    borderWidth: 2,
    borderColor: "#F0FAF4",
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

  /* ---- SEARCH ---- */
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  searchPlaceholder: {
    flex: 1,
    marginLeft: 10,
    color: "#9CA3AF",
    fontSize: 14,
  },
  searchFilter: {
    backgroundColor: "#E8F5E9",
    padding: 6,
    borderRadius: 10,
  },

  /* ---- ADDRESS LABEL ---- */
  addressLabelContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
    backgroundColor: "#f0f5fa",
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#0F9D58",
  },
  addressLabel: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "600",
    marginLeft: 8,
    marginRight: 4,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  addressValue: {
    fontSize: 13,
    color: "#0F9D58",
    fontWeight: "700",
    marginLeft: 4,
    flex: 1,
  },
  addressError: {
    color: "#EF4444",
    fontSize: 12,
  },

  /* ---- SALDO CARD ---- */
  saldoCard: {
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 24,
    backgroundColor: "#0F9D58",
    padding: 20,
    overflow: "hidden",
    shadowColor: "#0F9D58",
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
    color: "#A7F3D0",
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
    color: "#0F9D58",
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
    color: "#0F9D58",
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
    width: 58,
    height: 58,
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
    backgroundColor: "#E8F5E9",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginRight: 20,
  },
  placeholderText: {
    color: "#0F9D58",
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
    shadowColor: "#0F9D58",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  feedIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#E8F5E9",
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
    backgroundColor: "#0F9D58",
    borderRadius: 18,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0F9D58",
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
});
