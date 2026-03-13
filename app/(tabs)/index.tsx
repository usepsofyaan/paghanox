import { Ionicons } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { FlatList, Image, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";
import { RootState } from "../../redux";

type Role = "buyer" | "seller" | "courier";
type IoniconName = React.ComponentProps<typeof Ionicons>["name"];

type MenuItem = {
  title: string;
  icon: IoniconName;
};

export default function HomeScreen() {
  const user = useSelector((state: RootState) => state.auth.user);
  // 👉 nanti ambil dari auth / firestore / realtime db
  const role: Role = "buyer";
  const userName = "Usep";

  const quickMenus: MenuItem[] = [
    { title: "Semua Produk", icon: "storefront-outline" },
    { title: "Pesanan", icon: "receipt-outline" },
    { title: "Wishlist", icon: "heart-outline" },
    { title: "Chat", icon: "chatbubble-outline" },
  ];

  const feedData = useMemo(() => {
    if (role === "buyer") {
      return [
        { id: "1", title: "Produk Terlaris Hari Ini" },
        { id: "2", title: "Promo Gratis Ongkir" },
        { id: "3", title: "Produk Baru Untuk Anda" },
      ];
    }

    if (role === "seller") {
      return [
        { id: "1", title: "3 Pesanan Perlu Diproses" },
        { id: "2", title: "Penjualan Hari Ini Naik 20%" },
      ];
    }

    return [
      { id: "1", title: "2 Order Terdekat Siap Diantar" },
      { id: "2", title: "Target Pengiriman Hampir Tercapai" },
    ];
  }, [role]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ================= HEADER ================= */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Selamat Datang</Text>
            <Text style={styles.userName}>{user?.namaLengkap || "Pengguna"}</Text>
          </View>

          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="notifications-outline" size={24} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="search-outline" size={24} />
            </TouchableOpacity>
          </View>
        </View>

        {/* ================= QUICK MENU ================= */}
        <View style={styles.quickMenuContainer}>
          {quickMenus.map((item, index) => (
            <TouchableOpacity key={index} style={styles.quickMenuItem}>
              <View style={styles.quickMenuIcon}>
                <Ionicons name={item.icon} size={24} color="#0F9D58" />
              </View>
              <Text style={styles.quickMenuText}>{item.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ================= BANNER ================= */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 20 }}>
          <Image source={require("../../assets/images/banner1.jpeg")} style={styles.banner} />
          <Image source={require("../../assets/images/banner2.jpeg")} style={styles.banner} />
        </ScrollView>

        {/* ================= DYNAMIC FEED ================= */}
        <View style={{ marginTop: 25 }}>
          <Text style={styles.sectionTitle}>Aktivitas</Text>

          <FlatList
            data={feedData}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.feedCard}>
                <Text style={styles.feedText}>{item.title}</Text>
              </View>
            )}
          />
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F8FA",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
    alignItems: "center",
  },

  greeting: {
    fontSize: 14,
    color: "#777",
  },

  userName: {
    fontSize: 20,
    fontWeight: "bold",
  },

  headerRight: {
    flexDirection: "row",
  },

  iconBtn: {
    marginLeft: 15,
  },

  quickMenuContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 10,
    marginTop: 10,
  },

  quickMenuItem: {
    alignItems: "center",
  },

  quickMenuIcon: {
    backgroundColor: "#E8F5E9",
    padding: 14,
    borderRadius: 16,
    marginBottom: 6,
  },

  quickMenuText: {
    fontSize: 12,
    textAlign: "center",
  },

  banner: {
    width: 300,
    height: 140,
    borderRadius: 18,
    marginLeft: 20,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    paddingHorizontal: 20,
    marginBottom: 10,
  },

  feedCard: {
    backgroundColor: "white",
    marginHorizontal: 20,
    padding: 18,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 3,
  },

  feedText: {
    fontSize: 14,
    fontWeight: "500",
  },
});
