import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View, ScrollView, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type OrderStatus = "pending" | "picked_up" | "delivering" | "completed" | "cancelled";

interface Order {
  id: string;
  customerName: string;
  pickup: string;
  destination: string;
  fare: string;
  distance: string;
  status: OrderStatus;
  serviceType: "GOOBAR" | "FOODPER" | "GOJPER";
  createdAt: string;
}

// Mock Data
const mockOrders: Order[] = [
  {
    id: "ORD-001",
    customerName: "Budi Santoso",
    pickup: "Jl. Sudirman No. 123",
    destination: "Jl. Thamrin No. 45",
    fare: "Rp 25.000",
    distance: "3.2 km",
    status: "pending",
    serviceType: "GOOBAR",
    createdAt: "Baru saja",
  },
  {
    id: "ORD-002",
    customerName: "Siti Rahayu",
    pickup: "Jl. Gatot Subroto",
    destination: "Jl. HR Rasuna Said",
    fare: "Rp 35.000",
    distance: "5.1 km",
    status: "picked_up",
    serviceType: "GOJPER",
    createdAt: "5 menit lalu",
  },
  {
    id: "ORD-003",
    customerName: "Ahmad Fauzi",
    pickup: "Jl. Asia Afrika",
    destination: "Jl. Dago No. 88",
    fare: "Rp 18.000",
    distance: "2.8 km",
    status: "delivering",
    serviceType: "FOODPER",
    createdAt: "12 menit lalu",
  },
];

const mockHistoryOrders: Order[] = [
  {
    id: "ORD-H001",
    customerName: "Dewi Lestari",
    pickup: "Jl. Braga No. 10",
    destination: "Jl. Asia Afrika",
    fare: "Rp 22.000",
    distance: "4.0 km",
    status: "completed",
    serviceType: "GOOBAR",
    createdAt: "Kemarin, 14:30",
  },
  {
    id: "ORD-H002",
    customerName: "Rizky Pratama",
    pickup: "Jl. Merdeka No. 5",
    destination: "Jl. Sumatera No. 22",
    fare: "Rp 15.000",
    distance: "2.0 km",
    status: "completed",
    serviceType: "FOODPER",
    createdAt: "Kemarin, 11:15",
  },
  {
    id: "ORD-H003",
    customerName: "Putri Wulandari",
    pickup: "Jl. Pasteur No. 30",
    destination: "Jl. Sukajadi No. 8",
    fare: "Rp 28.000",
    distance: "4.5 km",
    status: "completed",
    serviceType: "GOJPER",
    createdAt: "2 hari lalu",
  },
];

const statusConfig: Record<OrderStatus, { label: string; color: string; bgColor: string }> = {
  pending: { label: "Menunggu", color: "#F59E0B", bgColor: "#FEF3C7" },
  picked_up: { label: "Sudah Diambil", color: "#3B82F6", bgColor: "#DBEAFE" },
  delivering: { label: "Dalam Perjalanan", color: "#8B5CF6", bgColor: "#EDE9FE" },
  completed: { label: "Selesai", color: "#22C55E", bgColor: "#DCFCE7" },
  cancelled: { label: "Dibatalkan", color: "#EF4444", bgColor: "#FEE2E2" },
};

const serviceIcons: Record<string, string> = {
  GOOBAR: "📦",
  FOODPER: "🍔",
  GOJPER: "🚗",
};

function OrderCard({ order, onAction }: { order: Order; onAction?: () => void }) {
  const status = statusConfig[order.status];
  const isPending = order.status === "pending";

  return (
    <View style={styles.orderCard}>
      {/* Header */}
      <View style={styles.orderHeader}>
        <View style={styles.serviceTag}>
          <Text style={styles.serviceIcon}>{serviceIcons[order.serviceType]}</Text>
          <Text style={styles.serviceName}>{order.serviceType}</Text>
        </View>
        <Text style={styles.orderTime}>{order.createdAt}</Text>
      </View>

      {/* Customer */}
      <View style={styles.customerRow}>
        <View style={styles.avatarSmall}>
          <Text style={styles.avatarTextSmall}>
            {order.customerName.charAt(0)}
          </Text>
        </View>
        <Text style={styles.customerName}>{order.customerName}</Text>
      </View>

      {/* Route */}
      <View style={styles.routeContainer}>
        <View style={styles.routePoint}>
          <View style={[styles.dot, { backgroundColor: "#22C55E" }]} />
          <Text style={styles.routeText} numberOfLines={1}>{order.pickup}</Text>
        </View>
        <View style={styles.routeLine} />
        <View style={styles.routePoint}>
          <View style={[styles.dot, { backgroundColor: "#EF4444" }]} />
          <Text style={styles.routeText} numberOfLines={1}>{order.destination}</Text>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.orderFooter}>
        <View style={styles.fareContainer}>
          <Text style={styles.fareLabel}>Fare</Text>
          <Text style={styles.fareValue}>{order.fare}</Text>
        </View>
        <View style={styles.distanceContainer}>
          <Text style={styles.distanceLabel}>Distance</Text>
          <Text style={styles.distanceValue}>{order.distance}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: status.bgColor }]}>
          <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
        </View>
      </View>

      {/* Action Button */}
      {isPending && (
        <TouchableOpacity style={styles.actionButton} onPress={onAction} activeOpacity={0.8}>
          <Text style={styles.actionButtonText}>Ambil Pesanan</Text>
        </TouchableOpacity>
      )}

      {order.status === "picked_up" && (
        <TouchableOpacity style={styles.actionButton} onPress={onAction} activeOpacity={0.8}>
          <Text style={styles.actionButtonText}>Antar Sekarang</Text>
        </TouchableOpacity>
      )}

      {order.status === "delivering" && (
        <TouchableOpacity style={styles.completedButton} onPress={onAction} activeOpacity={0.8}>
          <Text style={styles.completedButtonText}>Tandai Selesai</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function OrdersScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<"active" | "history">("active");
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    // TODO: Fetch orders from Firebase
    setTimeout(() => setRefreshing(false), 1000);
  };

  const displayOrders = activeTab === "active" ? mockOrders : mockHistoryOrders;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Orders</Text>
        <TouchableOpacity style={styles.notificationButton} activeOpacity={0.7}>
          <Text style={styles.notificationIcon}>🔔</Text>
          <View style={styles.notificationBadge} />
        </TouchableOpacity>
      </View>

      {/* Tab Selector */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "active" && styles.tabActive]}
          onPress={() => setActiveTab("active")}
          activeOpacity={0.7}
        >
          <Text style={[styles.tabText, activeTab === "active" && styles.tabTextActive]}>
            Aktif
          </Text>
          {activeTab === "active" && <View style={styles.tabIndicator} />}
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "history" && styles.tabActive]}
          onPress={() => setActiveTab("history")}
          activeOpacity={0.7}
        >
          <Text style={[styles.tabText, activeTab === "history" && styles.tabTextActive]}>
            Riwayat
          </Text>
          {activeTab === "history" && <View style={styles.tabIndicator} />}
        </TouchableOpacity>
      </View>

      {/* Order List */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#6366F1"
            colors={["#6366F1"]}
          />
        }
      >
        {displayOrders.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyTitle}>Tidak ada pesanan</Text>
            <Text style={styles.emptySubtitle}>
              {activeTab === "active"
                ? "Pesianan akan muncul di sini"
                : "Riwayat pesanan kosong"}
            </Text>
          </View>
        ) : (
          displayOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#0D0F14",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#F8FAFC",
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#1E293B",
    alignItems: "center",
    justifyContent: "center",
  },
  notificationIcon: {
    fontSize: 20,
  },
  notificationBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#EF4444",
    borderWidth: 2,
    borderColor: "#0D0F14",
  },

  // Tab
  tabContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  tab: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginRight: 8,
    position: "relative",
  },
  tabActive: {},
  tabText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#64748B",
  },
  tabTextActive: {
    color: "#F8FAFC",
  },
  tabIndicator: {
    position: "absolute",
    bottom: 0,
    left: 16,
    right: 16,
    height: 3,
    backgroundColor: "#6366F1",
    borderRadius: 2,
  },

  // Scroll View
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },

  // Order Card
  orderCard: {
    backgroundColor: "#1E293B",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  orderHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  serviceTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#334155",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  serviceIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  serviceName: {
    fontSize: 11,
    fontWeight: "600",
    color: "#F8FAFC",
  },
  orderTime: {
    fontSize: 11,
    color: "#64748B",
  },

  // Customer
  customerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  avatarSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#6366F1",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  avatarTextSmall: {
    fontSize: 14,
    fontWeight: "700",
    color: "#fff",
  },
  customerName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#F8FAFC",
  },

  // Route
  routeContainer: {
    marginBottom: 12,
  },
  routePoint: {
    flexDirection: "row",
    alignItems: "center",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 10,
  },
  routeLine: {
    width: 2,
    height: 20,
    backgroundColor: "#334155",
    marginLeft: 3,
    marginVertical: 2,
  },
  routeText: {
    fontSize: 13,
    color: "#94A3B8",
    flex: 1,
  },

  // Footer
  orderFooter: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  fareContainer: {
    marginRight: 16,
  },
  fareLabel: {
    fontSize: 10,
    color: "#64748B",
    marginBottom: 2,
  },
  fareValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#6366F1",
  },
  distanceContainer: {
    flex: 1,
  },
  distanceLabel: {
    fontSize: 10,
    color: "#64748B",
    marginBottom: 2,
  },
  distanceValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#F8FAFC",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "600",
  },

  // Action Button
  actionButton: {
    backgroundColor: "#6366F1",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#fff",
  },
  completedButton: {
    backgroundColor: "#22C55E",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  completedButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#fff",
  },

  // Empty State
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#F8FAFC",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
  },
});
