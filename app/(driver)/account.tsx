import React, { useState } from "react";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View, Switch, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppSelector } from "@/hooks/redux";

const MenuItems = [
  { id: 1, icon: "👤", label: "Edit Profil", arrow: ">" },
  { id: 2, icon: "🚗", label: "Info Kendaraan", arrow: ">" },
  { id: 3, icon: "✅", label: "Verifikasi Akun", arrow: ">" },
  { id: 4, icon: "🔔", label: "Pengaturan Notifikasi", arrow: ">" },
  { id: 5, icon: "❓", label: "Bantuan", arrow: ">" },
];

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAppSelector((state) => state.auth);

  const [isOnline, setIsOnline] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Apakah Anda yakin ingin keluar?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Keluar",
          style: "destructive",
          onPress: () => {
            // TODO: Implement logout logic
            router.replace("/signin");
          }
        },
      ]
    );
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Akun</Text>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          {/* Avatar */}
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user?.namaLengkap?.charAt(0)?.toUpperCase() || "D"}
              </Text>
            </View>
            <View style={styles.statusBadge}>
              <View style={[styles.statusDot, { backgroundColor: isOnline ? "#22C55E" : "#64748B" }]} />
            </View>
          </View>

          {/* Name & Rating */}
          <Text style={styles.name}>{user?.namaLengkap || "Driver Paghanox"}</Text>
          <Text style={styles.email}>{user?.email || "driver@paghanox.com"}</Text>

          {/* Rating */}
          <View style={styles.ratingContainer}>
            <Text style={styles.ratingIcon}>⭐</Text>
            <Text style={styles.ratingText}>4.8</Text>
            <Text style={styles.ratingCount}>(324 perjalanan)</Text>
          </View>
        </View>

        {/* Online Toggle */}
        <View style={styles.onlineCard}>
          <View style={styles.onlineInfo}>
            <Text style={styles.onlineTitle}>Status Online</Text>
            <Text style={styles.onlineSubtitle}>
              {isOnline ? "Anda menerima pesanan" : "Anda tidak menerima pesanan"}
            </Text>
          </View>
          <Switch
            value={isOnline}
            onValueChange={setIsOnline}
            trackColor={{ false: "#334155", true: "#6366F1" }}
            thumbColor={isOnline ? "#fff" : "#94A3B8"}
          />
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>156</Text>
            <Text style={styles.statLabel}>Total Order</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>Rp 12.5Jt</Text>
            <Text style={styles.statLabel}>Total Earning</Text>
          </View>
        </View>

        {/* Menu List */}
        <View style={styles.menuContainer}>
          {MenuItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.menuItem}
              activeOpacity={0.7}
            >
              <View style={styles.menuLeft}>
                <Text style={styles.menuIcon}>{item.icon}</Text>
                <Text style={styles.menuLabel}>{item.label}</Text>
              </View>
              <Text style={styles.menuArrow}>{item.arrow}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={styles.logoutText}>Keluar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#0D0F14",
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#F8FAFC",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },

  // Profile Card
  profileCard: {
    backgroundColor: "#1E293B",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    marginBottom: 16,
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 12,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#6366F1",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "700",
    color: "#fff",
  },
  statusBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#1E293B",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#1E293B",
  },
  statusDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  name: {
    fontSize: 20,
    fontWeight: "700",
    color: "#F8FAFC",
    marginBottom: 4,
  },
  email: {
    fontSize: 13,
    color: "#94A3B8",
    marginBottom: 12,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#334155",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  ratingIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#F8FAFC",
  },
  ratingCount: {
    fontSize: 12,
    color: "#94A3B8",
    marginLeft: 4,
  },

  // Online Toggle Card
  onlineCard: {
    backgroundColor: "#1E293B",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  onlineInfo: {
    flex: 1,
  },
  onlineTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#F8FAFC",
    marginBottom: 2,
  },
  onlineSubtitle: {
    fontSize: 12,
    color: "#94A3B8",
  },

  // Stats Row
  statsRow: {
    backgroundColor: "#1E293B",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    marginBottom: 20,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statDivider: {
    width: 1,
    backgroundColor: "#334155",
    marginHorizontal: 16,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#6366F1",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#94A3B8",
  },

  // Menu List
  menuContainer: {
    backgroundColor: "#1E293B",
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 20,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#334155",
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  menuIcon: {
    fontSize: 18,
    marginRight: 12,
  },
  menuLabel: {
    fontSize: 15,
    color: "#F8FAFC",
  },
  menuArrow: {
    fontSize: 16,
    color: "#64748B",
  },

  // Logout Button
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1E293B",
    borderRadius: 12,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "#EF4444",
  },
  logoutIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#EF4444",
  },
});
