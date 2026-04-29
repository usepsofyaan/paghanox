import OrderCard, { OrderItem } from "@/components/order-card";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import React, { useState } from "react";
import { Alert, FlatList, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from "react-native";

const MOCK_ORDERS: OrderItem[] = [
  {
    id: "1",
    productName: "Nasi Kuning",
    address: "Jl. Merdeka No. 123, Jakarta",
    purchaseDate: "29 April 2026",
    emoji: "🍚",
    price: 45000,
    restaurantRating: 4.5,
    orderStatus: "Terima",
    restaurantName: "Restoran Mak Ijah",
  },
  {
    id: "2",
    productName: "Gado-Gado",
    address: "Jl. Sultan Iskandar No. 456, Bandung",
    purchaseDate: "28 April 2026",
    emoji: "🥗",
    price: 35000,
    restaurantRating: 4.8,
    orderStatus: "Selesai",
    restaurantName: "Rumah Makan Nyoman",
  },
  {
    id: "3",
    productName: "Soto Ayam",
    address: "Jl. Kartini No. 789, Surabaya",
    purchaseDate: "27 April 2026",
    emoji: "🍜",
    price: 28000,
    restaurantRating: 4.3,
    orderStatus: "Selesai",
    restaurantName: "Warung Soto Tradisional",
  },
];

type TabFilter = "all" | "Terima" | "Selesai";

export default function PesananScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [searchText, setSearchText] = useState("");
  const [activeTab, setActiveTab] = useState<TabFilter>("all");

  const filteredOrders = MOCK_ORDERS.filter((order) => {
    const matchTab = activeTab === "all" || order.orderStatus === activeTab;
    const q = searchText.toLowerCase();
    const matchSearch = !q || order.productName.toLowerCase().includes(q) || order.restaurantName.toLowerCase().includes(q);
    return matchTab && matchSearch;
  });

  const handleGiveRating = (orderId: string) => {
    Alert.alert("Berikan Rating", "Berapa rating yang ingin Anda berikan?", [
      { text: "Batal", style: "cancel" },
      { text: "⭐ 1", onPress: () => Alert.alert("Berhasil", "Rating 1 bintang diberikan") },
      { text: "⭐⭐ 2", onPress: () => Alert.alert("Berhasil", "Rating 2 bintang diberikan") },
      { text: "⭐⭐⭐ 3", onPress: () => Alert.alert("Berhasil", "Rating 3 bintang diberikan") },
      { text: "⭐⭐⭐⭐ 4", onPress: () => Alert.alert("Berhasil", "Rating 4 bintang diberikan") },
      { text: "⭐⭐⭐⭐⭐ 5", onPress: () => Alert.alert("Berhasil", "Rating 5 bintang diberikan") },
    ]);
  };

  const handleGiveTip = (_orderId: string) => {
    Alert.alert("Berikan Tips", "Pilih nominal tips", [
      { text: "Batal", style: "cancel" },
      { text: "Rp 5.000", onPress: () => Alert.alert("Terima kasih", "Tips Rp 5.000 diberikan") },
      { text: "Rp 10.000", onPress: () => Alert.alert("Terima kasih", "Tips Rp 10.000 diberikan") },
      { text: "Rp 20.000", onPress: () => Alert.alert("Terima kasih", "Tips Rp 20.000 diberikan") },
    ]);
  };

  return (
    <ThemedView style={styles.container}>
      {/* Page Header */}
      <View style={styles.pageHeader}>
        <ThemedText style={styles.pageTitle}>Pesanan Saya</ThemedText>
        <ThemedText style={styles.pageSub}>{filteredOrders.length} pesanan ditemukan</ThemedText>
      </View>

      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <View style={[styles.searchBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
          <IconSymbol name="magnifyingglass" size={16} color="#999" />
          <TextInput style={[styles.searchInput, { color: colors.text }]} placeholder="Cari pesanan atau restoran..." placeholderTextColor="#999" value={searchText} onChangeText={setSearchText} />
        </View>
      </View>

      {/* Tab Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsContainer} style={styles.tabsScroll}>
        {(
          [
            { key: "all", label: "Semua" },
            { key: "Terima", label: "Aktif" },
            { key: "Selesai", label: "Selesai" },
          ] as { key: TabFilter; label: string }[]
        ).map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tab,
              {
                backgroundColor: activeTab === tab.key ? "#1D9E75" : colors.background,
                borderColor: activeTab === tab.key ? "#1D9E75" : colors.border,
              },
            ]}
            onPress={() => setActiveTab(tab.key)}
            activeOpacity={0.8}
          >
            <ThemedText style={[styles.tabLabel, { color: activeTab === tab.key ? "#fff" : colors.textSecondary }]}>{tab.label}</ThemedText>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Orders List */}
      {filteredOrders.length > 0 ? (
        <FlatList
          data={filteredOrders}
          renderItem={({ item }) => <OrderCard item={item} onGiveRating={handleGiveRating} onGiveTip={handleGiveTip} />}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <ThemedText style={styles.emptyIcon}>🛍️</ThemedText>
          <ThemedText style={styles.emptyText}>Belum ada pesanan</ThemedText>
          <ThemedText style={styles.emptySub}>Coba ubah filter atau kata kunci pencarian</ThemedText>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 10,
  },

  /* Page Header */
  pageHeader: {
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: "500",
    marginBottom: 2,
  },
  pageSub: {
    fontSize: 13,
    color: "#888",
  },

  /* Search */
  searchWrap: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 0.5,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: "400",
  },

  /* Tabs */
  tabsScroll: {
    flexGrow: 0,
    marginBottom: 8,
  },
  tabsContainer: {
    paddingHorizontal: 16,
    gap: 8,
    flexDirection: "row",
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 0.5,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: "500",
  },

  /* List */
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },

  /* Empty State */
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingBottom: 40,
  },
  emptyIcon: {
    fontSize: 42,
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: "500",
  },
  emptySub: {
    fontSize: 13,
    color: "#999",
    textAlign: "center",
    paddingHorizontal: 32,
  },
});
