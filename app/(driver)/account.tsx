import React, { useState } from "react";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View, Switch, Alert, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppSelector } from "@/hooks/redux";
import { useTheme } from "@/context/ThemeContext";

const MenuItems = [
  { id: 1, icon: "👤", label: "Edit Profil", arrow: ">" },
  { id: 2, icon: "🚗", label: "Info Kendaraan", arrow: ">" },
  { id: 3, icon: "✅", label: "Verifikasi Akun", arrow: ">" },
  { id: 4, icon: "🔔", label: "Pengaturan Notifikasi", arrow: ">" },
  { id: 5, icon: "🏥", label: "Layanan BPJSTK", arrow: ">" },
  { id: 6, icon: "❓", label: "Bantuan", arrow: ">" },
];

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAppSelector((state) => state.auth);
  const { theme, isDark, toggleTheme } = useTheme();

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
            router.replace("/signin");
          }
        },
      ]
    );
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Akun</Text>
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Profile Card */}
        <View style={[styles.profileCard, { backgroundColor: theme.backgroundSecondary }]}>
          {/* Avatar */}
          <View style={styles.avatarContainer}>
            <View style={[styles.avatar, { backgroundColor: theme.tint }]}>
              <Text style={styles.avatarText}>
                {user?.namaLengkap?.charAt(0)?.toUpperCase() || "D"}
              </Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: theme.backgroundSecondary, borderColor: theme.backgroundSecondary }]}>
              <View style={[styles.statusDot, { backgroundColor: isOnline ? "#22C55E" : theme.textMuted }]} />
            </View>
          </View>

          {/* Name & Email */}
          <Text style={[styles.name, { color: theme.text }]}>{user?.namaLengkap || "Driver Paghanox"}</Text>
          <Text style={[styles.email, { color: theme.textSecondary }]}>{user?.email || "driver@paghanox.com"}</Text>

          {/* Rating */}
          <View style={[styles.ratingContainer, { backgroundColor: theme.border }]}>
            <Text style={styles.ratingIcon}>⭐</Text>
            <Text style={[styles.ratingText, { color: theme.text }]}>4.8</Text>
            <Text style={[styles.ratingCount, { color: theme.textSecondary }]}>(324 perjalanan)</Text>
          </View>
        </View>

        {/* Theme Toggle Card */}
        <View style={[styles.themeCard, { backgroundColor: theme.backgroundSecondary }]}>
          <View style={styles.themeLeft}>
            <Text style={styles.themeIcon}>{isDark ? "🌙" : "☀️"}</Text>
            <View>
              <Text style={[styles.themeTitle, { color: theme.text }]}>Tema Aplikasi</Text>
              <Text style={[styles.themeSubtitle, { color: theme.textSecondary }]}>
                {isDark ? "Dark Mode" : "Light Mode"}
              </Text>
            </View>
          </View>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: theme.border, true: theme.tint }}
            thumbColor="#fff"
          />
        </View>

        {/* Online Toggle */}
        <View style={[styles.onlineCard, { backgroundColor: theme.backgroundSecondary }]}>
          <View style={styles.onlineInfo}>
            <Text style={[styles.onlineTitle, { color: theme.text }]}>Status Online</Text>
            <Text style={[styles.onlineSubtitle, { color: theme.textSecondary }]}>
              {isOnline ? "Anda menerima pesanan" : "Anda tidak menerima pesanan"}
            </Text>
          </View>
          <Switch
            value={isOnline}
            onValueChange={setIsOnline}
            trackColor={{ false: theme.border, true: theme.tint }}
            thumbColor="#fff"
          />
        </View>

        {/* Stats Row */}
        <View style={[styles.statsRow, { backgroundColor: theme.backgroundSecondary }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.tint }]}>156</Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Total Order</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.tint }]}>Rp 12.5Jt</Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Total Earning</Text>
          </View>
        </View>

        {/* Menu List */}
        <View style={[styles.menuContainer, { backgroundColor: theme.backgroundSecondary }]}>
          {MenuItems.map((item, index) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.menuItem,
                index < MenuItems.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border }
              ]}
              activeOpacity={0.7}
            >
              <View style={styles.menuLeft}>
                <Text style={styles.menuIcon}>{item.icon}</Text>
                <Text style={[styles.menuLabel, { color: theme.text }]}>{item.label}</Text>
              </View>
              <Text style={[styles.menuArrow, { color: theme.textMuted }]}>{item.arrow}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={[styles.logoutButton, { backgroundColor: theme.backgroundSecondary, borderColor: "#EF4444" }]}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={styles.logoutText}>Keluar</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  scrollContent: {
    paddingBottom: 40,
  },

  // Profile Card
  profileCard: {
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
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  statusDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  name: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 4,
  },
  email: {
    fontSize: 13,
    marginBottom: 12,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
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
  },
  ratingCount: {
    fontSize: 12,
    marginLeft: 4,
  },

  // Theme Toggle Card
  themeCard: {
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  themeLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  themeIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  themeTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },
  themeSubtitle: {
    fontSize: 12,
  },

  // Online Toggle Card
  onlineCard: {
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
    marginBottom: 2,
  },
  onlineSubtitle: {
    fontSize: 12,
  },

  // Stats Row
  statsRow: {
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
    marginHorizontal: 16,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
  },

  // Menu List
  menuContainer: {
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
  },
  menuArrow: {
    fontSize: 16,
  },

  // Logout Button
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    paddingVertical: 14,
    borderWidth: 1,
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
