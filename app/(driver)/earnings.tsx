import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View, ScrollView, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Transaction {
  id: string;
  date: string;
  amount: string;
  type: "earning" | "withdraw";
  description: string;
  orderId?: string;
}

// Mock Data
const mockTransactions: Transaction[] = [
  { id: "TX001", date: "Hari ini, 14:30", amount: "Rp 45.000", type: "earning", description: "Order GOOBAR - Jl. Sudirman", orderId: "ORD-001" },
  { id: "TX002", date: "Hari ini, 12:15", amount: "Rp 32.000", type: "earning", description: "Order GOJPER - Jl. Thamrin", orderId: "ORD-002" },
  { id: "TX003", date: "Hari ini, 10:45", amount: "Rp 28.000", type: "earning", description: "Order FOODPER - Jl. Gatot Subroto", orderId: "ORD-003" },
  { id: "TX004", date: "Kemarin, 18:20", amount: "Rp 55.000", type: "earning", description: "Order GOOBAR - Jl. Braga", orderId: "ORD-004" },
  { id: "TX005", date: "Kemarin, 16:00", amount: "Rp 38.000", type: "earning", description: "Order GOJPER - Jl. Merdeka", orderId: "ORD-005" },
  { id: "TX006", date: "Kemarin, 14:30", amount: "-Rp 500.000", type: "withdraw", description: "Penarikan ke Bank BCA" },
  { id: "TX007", date: "2 hari lalu, 19:00", amount: "Rp 42.000", type: "earning", description: "Order FOODPER - Jl. Asia Afrika", orderId: "ORD-007" },
  { id: "TX008", date: "2 hari lalu, 17:30", amount: "Rp 35.000", type: "earning", description: "Order GOOBAR - Jl. Dago", orderId: "ORD-008" },
];

const summaryData = {
  today: "Rp 105.000",
  thisWeek: "Rp 845.000",
  thisMonth: "Rp 3.250.000",
  allTime: "Rp 12.500.000",
};

const weeklyData = [
  { day: "Sen", amount: "Rp 180.000", completed: 8 },
  { day: "Sel", amount: "Rp 220.000", completed: 10 },
  { day: "Rab", amount: "Rp 150.000", completed: 6 },
  { day: "Kam", amount: "Rp 280.000", completed: 12 },
  { day: "Jum", amount: "Rp 195.000", completed: 9 },
  { day: "Sab", amount: "Rp 350.000", completed: 15 },
  { day: "Min", amount: "Rp 120.000", completed: 5 },
];

export default function EarningsScreen() {
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    // TODO: Fetch earnings from Firebase
    setTimeout(() => setRefreshing(false), 1000);
  };

  const maxAmount = Math.max(...weeklyData.map(d => parseInt(d.amount.replace(/[^0-9]/g, ""))));

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Penghasilan</Text>
        <TouchableOpacity style={styles.withdrawButton} activeOpacity={0.8}>
          <Text style={styles.withdrawButtonText}>Tarik Dana</Text>
        </TouchableOpacity>
      </View>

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
        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Total Penghasilan</Text>
          <Text style={styles.balanceValue}>{summaryData.thisMonth}</Text>
          <Text style={styles.balanceSubtext}>Bulan ini</Text>
        </View>

        {/* Summary Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>📅</Text>
            <Text style={styles.statLabel}>Hari Ini</Text>
            <Text style={styles.statValue}>{summaryData.today}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>📆</Text>
            <Text style={styles.statLabel}>Minggu Ini</Text>
            <Text style={styles.statValue}>{summaryData.thisWeek}</Text>
          </View>
        </View>

        {/* Weekly Chart */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Ringkasan Mingguan</Text>
          <View style={styles.chartContainer}>
            {weeklyData.map((day, index) => {
              const heightPercent = (parseInt(day.amount.replace(/[^0-9]/g, "")) / maxAmount) * 100;
              return (
                <View key={index} style={styles.chartBar}>
                  <View style={styles.barWrapper}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: `${Math.max(heightPercent, 5)}%`,
                          backgroundColor: index === 4 ? "#6366F1" : "#334155",
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.barLabel}>{day.day}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* All Time Stats */}
        <View style={styles.allTimeCard}>
          <View style={styles.allTimeLeft}>
            <Text style={styles.allTimeIcon}>💰</Text>
            <View>
              <Text style={styles.allTimeLabel}>Semua Waktu</Text>
              <Text style={styles.allTimeValue}>{summaryData.allTime}</Text>
            </View>
          </View>
          <View style={styles.allTimeDivider} />
          <View style={styles.allTimeRight}>
            <Text style={styles.allTimeIcon}>📊</Text>
            <View>
              <Text style={styles.allTimeLabel}>Total Order</Text>
              <Text style={styles.allTimeValue}>156</Text>
            </View>
          </View>
        </View>

        {/* Transaction List */}
        <View style={styles.transactionSection}>
          <Text style={styles.sectionTitle}>Riwayat Transaksi</Text>
          {mockTransactions.map((tx) => (
            <View key={tx.id} style={styles.transactionItem}>
              <View style={styles.txLeft}>
                <View
                  style={[
                    styles.txIcon,
                    { backgroundColor: tx.type === "earning" ? "#DCFCE7" : "#FEE2E2" },
                  ]}
                >
                  <Text style={styles.txIconText}>
                    {tx.type === "earning" ? "💵" : "🏦"}
                  </Text>
                </View>
                <View style={styles.txInfo}>
                  <Text style={styles.txDescription}>{tx.description}</Text>
                  <Text style={styles.txDate}>{tx.date}</Text>
                </View>
              </View>
              <Text
                style={[
                  styles.txAmount,
                  { color: tx.type === "earning" ? "#22C55E" : "#EF4444" },
                ]}
              >
                {tx.amount}
              </Text>
            </View>
          ))}
        </View>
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
  withdrawButton: {
    backgroundColor: "#6366F1",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  withdrawButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#fff",
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },

  // Balance Card
  balanceCard: {
    backgroundColor: "#6366F1",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    marginBottom: 16,
  },
  balanceLabel: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.7)",
    marginBottom: 8,
  },
  balanceValue: {
    fontSize: 36,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 4,
  },
  balanceSubtext: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.7)",
  },

  // Stats Container
  statsContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#1E293B",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 12,
    color: "#94A3B8",
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#F8FAFC",
  },

  // Chart Card
  chartCard: {
    backgroundColor: "#1E293B",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#F8FAFC",
    marginBottom: 16,
  },
  chartContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 100,
  },
  chartBar: {
    flex: 1,
    alignItems: "center",
  },
  barWrapper: {
    flex: 1,
    width: "100%",
    justifyContent: "flex-end",
    paddingHorizontal: 4,
  },
  bar: {
    width: "100%",
    borderRadius: 4,
    minHeight: 4,
  },
  barLabel: {
    fontSize: 10,
    color: "#64748B",
    marginTop: 8,
  },

  // All Time Card
  allTimeCard: {
    backgroundColor: "#1E293B",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  allTimeLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  allTimeRight: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  allTimeIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  allTimeDivider: {
    width: 1,
    height: 40,
    backgroundColor: "#334155",
    marginHorizontal: 16,
  },
  allTimeLabel: {
    fontSize: 11,
    color: "#94A3B8",
    marginBottom: 2,
  },
  allTimeValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#F8FAFC",
  },

  // Transaction Section
  transactionSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#F8FAFC",
    marginBottom: 12,
  },
  transactionItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#1E293B",
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },
  txLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  txIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  txIconText: {
    fontSize: 18,
  },
  txInfo: {
    flex: 1,
  },
  txDescription: {
    fontSize: 13,
    fontWeight: "600",
    color: "#F8FAFC",
    marginBottom: 2,
  },
  txDate: {
    fontSize: 11,
    color: "#64748B",
  },
  txAmount: {
    fontSize: 14,
    fontWeight: "700",
  },
});
