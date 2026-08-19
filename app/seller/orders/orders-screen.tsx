import { useRouter } from "expo-router";
import React from "react";
import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { OrderCard } from "../../../components/orders/OrderCard";
import { FILTER_TABS } from "../../../constants/orderConstants";
import { useOrders } from "../../../hooks/useOrders";
import { Order, OrderFilterStatus } from "../../../types/order";

export default function SellerOrdersScreen() {
  const router = useRouter();
  const { filteredOrders, activeFilter, isLoading, pendingCount, setActiveFilter, refreshOrders } = useOrders();

  const handleOrderPress = (order: Order) => {
    router.push(`../seller/orders/${order.id}`);
  };

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Pesanan Masuk</Text>
          <Text style={styles.headerSub}>Kelola pesanan toko Anda</Text>
        </View>
        {pendingCount > 0 && (
          <View style={styles.pendingBadge}>
            <Text style={styles.pendingBadgeText}>{pendingCount} baru</Text>
          </View>
        )}
      </View>

      {/* Filter tabs */}
      <View style={styles.filterWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.key;
            return (
              <TouchableOpacity key={tab.key} style={[styles.filterTab, isActive && styles.filterTabActive]} onPress={() => setActiveFilter(tab.key as OrderFilterStatus)}>
                <Text style={[styles.filterTabText, isActive && styles.filterTabTextActive]}>{tab.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Order list */}
      <FlatList
        data={filteredOrders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refreshOrders} tintColor="#22C55E" />}
        renderItem={({ item }) => <OrderCard order={item} onPress={handleOrderPress} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyTitle}>Tidak ada pesanan</Text>
            <Text style={styles.emptySubtitle}>{activeFilter === "all" ? "Belum ada pesanan masuk saat ini." : `Tidak ada pesanan dengan status "${FILTER_TABS.find((t) => t.key === activeFilter)?.label}".`}</Text>
          </View>
        }
      />
    </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 56,
    paddingBottom: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111827",
  },
  headerSub: {
    fontSize: 13,
    color: "#9CA3AF",
    marginTop: 2,
  },
  pendingBadge: {
    backgroundColor: "#FEF2F2",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  pendingBadgeText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#EF4444",
  },
  filterWrapper: {
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  filterScroll: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 99,
    backgroundColor: "#F3F4F6",
  },
  filterTabActive: {
    backgroundColor: "#111827",
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
  },
  filterTabTextActive: {
    color: "#fff",
  },
  listContent: {
    padding: 14,
    paddingBottom: 40,
  },
  empty: {
    alignItems: "center",
    paddingTop: 64,
    gap: 8,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#374151",
  },
  emptySubtitle: {
    fontSize: 13,
    color: "#9CA3AF",
    textAlign: "center",
    paddingHorizontal: 32,
  },
});
