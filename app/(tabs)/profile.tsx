import { useRouter } from "expo-router";
import { signOut } from "firebase/auth";
import { get, getDatabase, ref } from "firebase/database";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";
import { auth } from "../../lib/firebase";
import { RootState } from "../../redux/index";

export default function ProfileScreen() {
  const router = useRouter();
  const user = useSelector((state: RootState) => state.auth.user);

  const handleMulaiJualan = async () => {
    const user = auth.currentUser;

    if (!user) {
      Alert.alert("Error", "User tidak ditemukan");
      return;
    }

    try {
      const db = getDatabase();
      const snapshot = await get(ref(db, "users/" + user.uid));

      if (snapshot.exists()) {
        const data = snapshot.val();

        if (data.role === "jasa") {
          router.push("/jasa-provider");
        } else if (data.role === "seller") {
          if (data.sellerProfile?.businessType === "service") {
            router.push("/jasa-provider");
          } else if (data.sellerProfile?.businessType === "product") {
            router.push("/seller/dashboard");
          } else {
            router.push("/seller/sell");
          }
        } else {
          router.push("/seller/sell");
        }
      } else {
        router.push("/seller/sell");
      }
    } catch (error) {
      Alert.alert("Error", "Gagal mengambil data user");
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView style={styles.container} edges={["top"]}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
          {/* Header Banner */}
          <View style={styles.headerBanner}>
            <Text style={styles.pageTitle}>Profil Saya</Text>
            <View style={styles.avatarWrap}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{user ? "👤" : "🔐"}</Text>
              </View>
              {user && <View style={styles.onlineBadge} />}
            </View>
          </View>

          <View style={styles.body}>
            {user ? (
              <>
                {/* Info */}
                <Text style={styles.nameText}>{user.email}</Text>
                <Text style={styles.subText}>Akun aktif</Text>

                {/* Stats */}
                <View style={styles.statsRow}>
                  {[
                    { val: "12", lbl: "Pesanan" },
                    { val: "4", lbl: "Wishlist" },
                    { val: "2", lbl: "Ulasan" },
                  ].map((s, i) => (
                    <View key={i} style={[styles.statItem, i < 2 && styles.statBorder]}>
                      <Text style={styles.statVal}>{s.val}</Text>
                      <Text style={styles.statLbl}>{s.lbl}</Text>
                    </View>
                  ))}
                </View>

                {/* Menu */}
                <View style={styles.menuCard}>
                  {[
                    { icon: "🔒", label: "Keamanan Akun", bg: "#EFF6FF" },
                    { icon: "🔔", label: "Notifikasi", bg: "#F0FDF4" },
                    { icon: "🎨", label: "Tampilan", bg: "#FFF7ED" },
                  ].map((item, i) => (
                    <TouchableOpacity key={i} style={[styles.menuItem, i < 2 && styles.menuBorder]}>
                      <View style={[styles.menuIcon, { backgroundColor: item.bg }]}>
                        <Text style={{ fontSize: 14 }}>{item.icon}</Text>
                      </View>
                      <Text style={styles.menuLabel}>{item.label}</Text>
                      <Text style={styles.menuChevron}>›</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Logout */}
                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                  <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
                {user?.role !== "driver" && (
                  <TouchableOpacity style={styles.sellBtn} onPress={handleMulaiJualan}>
                    <Text style={styles.btnText}>Mulai Jualan</Text>
                  </TouchableOpacity>
                )}
              </>
            ) : (
              <>
                <Text style={styles.nameText}>Belum Masuk</Text>
                <Text style={styles.subText}>Login untuk melihat profil Anda</Text>

                {/* Benefits card */}
                <View style={styles.benefitCard}>
                  <Text style={styles.benefitTitle}>Keuntungan bergabung:</Text>
                  {["Simpan riwayat pesanan", "Wishlist favorit", "Notifikasi penawaran"].map((t, i) => (
                    <Text key={i} style={styles.benefitItem}>
                      ✓ {t}
                    </Text>
                  ))}
                </View>

                <TouchableOpacity style={styles.signinBtn} onPress={() => router.push("/signin")}>
                  <Text style={styles.signinText}>Masuk / Sign In</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.signupBtn} onPress={() => router.push("/signup")}>
                  <Text style={styles.signupText}>Daftar / Sign Up</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const BLUE = "#6366F1";

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flex: 1, backgroundColor: "#EEF0F5" },
  content: { paddingBottom: 40 },

  /* Header */
  headerBanner: {
    height: 140,
    backgroundColor: BLUE,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    alignItems: "center",
    paddingTop: 0,
  },
  pageTitle: { color: "rgba(255,255,255,0.85)", fontSize: 14, fontWeight: "500" },
  avatarWrap: { position: "absolute", bottom: -36 },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "white",
    borderWidth: 3,
    borderColor: "white",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: BLUE,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  avatarText: { fontSize: 28 },
  onlineBadge: {
    position: "absolute",
    bottom: 3,
    right: 3,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#10B981",
    borderWidth: 2,
    borderColor: "white",
  },

  /* Body */
  body: { marginTop: 52, paddingHorizontal: 20 },
  nameText: { fontSize: 18, fontWeight: "600", color: "#111827", textAlign: "center", marginBottom: 4 },
  subText: { fontSize: 13, color: "#6B7280", textAlign: "center", marginBottom: 20 },

  /* Stats */
  statsRow: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: "#E5E7EB",
    marginBottom: 20,
    overflow: "hidden",
  },
  statItem: { flex: 1, paddingVertical: 10, alignItems: "center" },
  statBorder: { borderRightWidth: 0.5, borderRightColor: "#E5E7EB" },
  statVal: { fontSize: 16, fontWeight: "600", color: BLUE },
  statLbl: { fontSize: 10, color: "#9CA3AF", marginTop: 2 },

  /* Menu */
  menuCard: {
    backgroundColor: "white",
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: "#E5E7EB",
    marginBottom: 16,
    overflow: "hidden",
  },
  menuItem: { flexDirection: "row", alignItems: "center", padding: 12, gap: 10 },
  menuBorder: { borderBottomWidth: 0.5, borderBottomColor: "#E5E7EB" },
  menuIcon: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  menuLabel: { flex: 1, fontSize: 13, color: "#111827" },
  menuChevron: { fontSize: 16, color: "#9CA3AF" },

  /* Logout */
  logoutBtn: {
    backgroundColor: "#FEE2E2",
    borderWidth: 0.5,
    borderColor: "#FECACA",
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
  },
  logoutText: { color: "#DC2626", fontWeight: "600", fontSize: 14 },

  /* Guest */
  benefitCard: {
    backgroundColor: "white",
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: "#E5E7EB",
    padding: 16,
    marginBottom: 16,
  },
  benefitTitle: { fontSize: 13, fontWeight: "600", color: "#111827", marginBottom: 8 },
  benefitItem: { fontSize: 12, color: "#6B7280", marginBottom: 4 },

  signinBtn: {
    backgroundColor: BLUE,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    marginBottom: 10,
  },
  signinText: { color: "white", fontWeight: "600", fontSize: 14 },

  signupBtn: {
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderColor: BLUE,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
  },
  signupText: { color: BLUE, fontWeight: "600", fontSize: 14 },
  sellBtn: {
    backgroundColor: "#10B981",
    width: "100%",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },

  btnText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
});
