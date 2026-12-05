import { Href, useRouter } from "expo-router";
import { signOut } from "firebase/auth";
import { get, ref } from "firebase/database";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Colors, Shadow } from "../../constants/theme";
import { auth, db } from "../../lib/firebase";
import { AppDispatch, RootState } from "../../redux/index";
import { setNamaToko } from "../../redux/slices/sellerSlice";

export default function SellerDashboard() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const namaToko = useSelector((state: RootState) => state.seller.namaToko);
  const [businessType, setBusinessType] = useState<"product" | null>(null);
  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      const uid = auth.currentUser?.uid;
      if (!uid) {
        router.replace("/signin");
        return;
      }

      try {
        const snapshot = await get(ref(db, `users/${uid}`));
        if (!active) return;
        const userData = snapshot.val();
        if (!snapshot.exists() || (userData.role !== "seller" && userData.role !== "jasa")) {
          router.replace("/(tabs)/index");
          return;
        }

        if (userData.role === "jasa" || userData.sellerProfile?.businessType === "service") {
          router.replace("/jasa-provider");
          return;
        }

        if (userData.sellerProfile?.businessType !== "product") {
          router.replace("/seller/sell");
          return;
        }

        setBusinessType("product");
        const displayName = userData.sellerProfile?.namaToko ?? userData.namaLengkap ?? "";
        if (displayName) dispatch(setNamaToko(displayName));
      } catch (error) {
        if (active) {
          setDashboardError(error instanceof Error ? error.message : "Gagal memuat dashboard.");
        }
      } finally {
        if (active) setLoadingDashboard(false);
      }
    };

    void loadDashboard();
    return () => {
      active = false;
    };
  }, [dispatch, router]);

  type MenuRoute = Href;

  const productMenus: { title: string; route: MenuRoute; icon: string }[] = [
    { title: "Tambah Produk", route: "/seller/add-products" as Href, icon: "📦" },
    { title: "Daftar Produk", route: "/seller/seller-products" as Href, icon: "📦" },
    { title: "Pesanan Masuk", route: "/seller/orders/orders-screen" as Href, icon: "🧾" },
    { title: "Statistik Penjualan", route: "/seller/statistic" as Href, icon: "📊" },
    { title: "Pengaturan Toko", route: "/seller/settings" as Href, icon: "⚙️" },
  ];
  const menus = businessType === "product" ? productMenus : [];

  const handleLogout = async () => {
    await signOut(auth);
    router.replace("/signin");
  };

  return (
    <View style={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Halo Seller 👋</Text>
        <Text style={styles.name}>{namaToko}</Text>
      </View>

      {/* CONTENT */}
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>Menu Penjual</Text>

        {loadingDashboard ? (
          <ActivityIndicator size="large" color="#6366F1" style={styles.loading} />
        ) : dashboardError ? (
          <Text style={styles.errorText}>{dashboardError}</Text>
        ) : (
          <View style={styles.grid}>
            {menus.map((item, index) => (
              <TouchableOpacity key={index} style={styles.card} onPress={() => router.push(item.route)}>
                <Text style={styles.icon}>{item.icon}</Text>
                <Text style={styles.cardTitle}>{item.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* LOGOUT */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Keluar</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.backgroundSecondary,
  },
  header: {
    backgroundColor: Colors.light.tint,
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  greeting: {
    color: "#fff",
    fontSize: 16,
  },
  name: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 5,
  },
  content: {
    padding: 20,
  },
  loading: { paddingVertical: 28 },
  errorText: { color: "#B91C1C", paddingVertical: 24 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  card: {
    width: "48%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 18,
    marginBottom: 15,
    ...Shadow.sm,
  },
  icon: {
    fontSize: 30,
  },
  cardTitle: {
    marginTop: 10,
    fontWeight: "600",
  },
  logoutBtn: {
    marginTop: 30,
    backgroundColor: Colors.light.danger,
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  logoutText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
