import { Href, useRouter } from "expo-router";
import { signOut } from "firebase/auth";
import { get, ref } from "firebase/database";
import { useEffect } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Colors, Shadow } from "../../constants/theme";
import { auth, db } from "../../lib/firebase";
import { AppDispatch, RootState } from "../../redux/index";
import { setNamaToko } from "../../redux/slices/sellerSlice";

export default function SellerDashboard() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const namaToko = useSelector((state: RootState) => state.seller.namaToko);

  useEffect(() => {
    const fetchNamaToko = async () => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;

      // ✅ Ambil dari path: users/{uid}/sellerProfile/namaToko
      const snapshot = await get(ref(db, `users/${uid}/sellerProfile/namaToko`));

      if (snapshot.exists()) {
        dispatch(setNamaToko(snapshot.val()));
      }
    };

    if (!namaToko) {
      fetchNamaToko();
    }
  }, []);

  type MenuRoute = Href;

  const menus: { title: string; route: MenuRoute; icon: string }[] = [
    { title: "Tambah Produk", route: "/seller/add-products" as Href, icon: "📦" },
    { title: "Daftar Produk", route: "/seller/seller-products" as Href, icon: "📦" },
    { title: "Pesanan Masuk", route: "/seller/orders/orders-screen" as Href, icon: "🧾" },
    { title: "Kelola Jasaku", route: "/jasa-provider" as Href, icon: "🛠️" },
    { title: "Statistik Penjualan", route: "/seller/statistic" as Href, icon: "📊" },
    { title: "Pengaturan Toko", route: "/seller/settings" as Href, icon: "⚙️" },
  ];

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

        <View style={styles.grid}>
          {menus.map((item, index) => (
            <TouchableOpacity key={index} style={styles.card} onPress={() => router.push(item.route)}>
              <Text style={styles.icon}>{item.icon}</Text>
              <Text style={styles.cardTitle}>{item.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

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
