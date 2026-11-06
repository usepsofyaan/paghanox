import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SignupScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <View style={styles.container}>
        {/* ── Header / Brand ── */}
        <View style={styles.header}>
          <Text style={styles.heroTitle}>
            Bergabung dengan{"\n"}
            <Text style={styles.heroAccent}>Paghanox</Text>
          </Text>
          <Text style={styles.heroSub}>Pilih tipe akun yang sesuai dengan kebutuhan kamu.</Text>
        </View>

        {/* ── User Benefit Card ── */}
        <TouchableOpacity style={styles.benefitCard} onPress={() => router.push("/signup-user")} activeOpacity={0.85}>
          <View style={styles.benefitHeader}>
            <Text style={styles.benefitTitle}>Bergabung sebagai User</Text>
          </View>
          <Text style={styles.benefitSubtitle}>Belanja dan kelola pesanan dengan mudah</Text>
          <View style={styles.benefitList}>
            <Text style={styles.benefitItem}>✦ Belanja produk berkualitas</Text>
            <Text style={styles.benefitItem}>✦ Pengiriman cepat & aman</Text>
            <Text style={styles.benefitItem}>✦ Promo eksklusif setiap hari</Text>
          </View>
          <View style={styles.benefitAction}>
            <Text style={styles.benefitActionText}>Lanjut sebagai User</Text>
            <Text style={styles.benefitArrow}>→</Text>
          </View>
        </TouchableOpacity>

        {/* ── Driver Benefit Card ── */}
        <TouchableOpacity style={styles.benefitCard} onPress={() => router.push("/signup-driver")} activeOpacity={0.85}>
          <View style={styles.benefitHeader}>
            <Text style={[styles.benefitTitle, styles.benefitTitleDriver]}>Bergabung sebagai Driver</Text>
          </View>
          <Text style={styles.benefitSubtitle}>Mulai menghasilkan dengan menjadi driver Paghanox</Text>
          <View style={styles.benefitList}>
            <Text style={styles.benefitItem}>✦ Penghasilan tambahan setiap hari</Text>
            <Text style={styles.benefitItem}>✦ Waktu kerja yang fleksibel</Text>
            <Text style={styles.benefitItem}>✦ Bonus dan insentif menarik</Text>
          </View>
          <View style={styles.benefitAction}>
            <Text style={[styles.benefitActionText, styles.benefitActionTextDriver]}>Lanjut sebagai Driver</Text>
            <Text style={styles.benefitArrow}>→</Text>
          </View>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#EEF2FF",
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },

  /* Header */
  header: {
    marginBottom: 32,
  },
  heroTitle: {
    color: "#0D1B2A",
    fontSize: 32,
    fontWeight: "800",
    lineHeight: 40,
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  heroAccent: {
    color: "#6366F1",
  },
  heroSub: {
    color: "#6B7280",
    fontSize: 14,
    lineHeight: 21,
  },

  /* Benefit Cards */
  benefitCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  benefitHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  benefitTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0D1B2A",
  },
  benefitTitleDriver: {
    color: "#FFFFFF",
  },
  benefitSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 16,
    marginLeft: 40,
  },
  benefitList: {
    marginBottom: 20,
  },
  benefitItem: {
    fontSize: 13,
    color: "#374151",
    marginBottom: 8,
    marginLeft: 40,
  },
  benefitAction: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#6366F1",
    borderRadius: 12,
    paddingVertical: 14,
    gap: 8,
  },
  benefitActionText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  benefitActionTextDriver: {
    color: "#FFFFFF",
  },
  benefitArrow: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
