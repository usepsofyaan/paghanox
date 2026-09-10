import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function SignupScreen() {
  const router = useRouter();

  return (
    <View style={styles.root}>
      <View style={styles.container}>
        {/* ── Header / Brand ── */}
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <View style={styles.logoMark}>
              <Text style={styles.logoMarkText}>Px</Text>
            </View>
            <Text style={styles.logoName}>Paghanox</Text>
          </View>
          <Text style={styles.heroTitle}>
            Bergabung dengan{"\n"}
            <Text style={styles.heroAccent}>Paghanox</Text>
          </Text>
          <Text style={styles.heroSub}>Pilih tipe akun yang sesuai dengan kebutuhan kamu.</Text>
        </View>

        {/* ── User Benefit Card ── */}
        <TouchableOpacity
          style={styles.benefitCard}
          onPress={() => router.push("/signup-user")}
          activeOpacity={0.85}
        >
          <View style={styles.benefitHeader}>
            <Text style={styles.benefitIcon}>👤</Text>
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
        <TouchableOpacity
          style={[styles.benefitCard, styles.benefitCardDriver]}
          onPress={() => router.push("/signup-driver")}
          activeOpacity={0.85}
        >
          <View style={styles.benefitHeader}>
            <Text style={styles.benefitIcon}>🚗</Text>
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

        {/* ── Sign In Link ── */}
        <View style={styles.signinRow}>
          <Text style={styles.signinText}>Sudah punya akun? </Text>
          <TouchableOpacity onPress={() => router.push("/signin")}>
            <Text style={styles.signinLink}>Masuk di sini</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#0D0F14",
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },

  /* Header */
  header: {
    marginBottom: 32,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 24,
  },
  logoMark: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#6366F1",
    alignItems: "center",
    justifyContent: "center",
  },
  logoMarkText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 15,
    letterSpacing: -0.5,
  },
  logoName: {
    color: "#F1F5F9",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  heroTitle: {
    color: "#F8FAFC",
    fontSize: 32,
    fontWeight: "800",
    lineHeight: 40,
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  heroAccent: {
    color: "#818CF8",
  },
  heroSub: {
    color: "#475569",
    fontSize: 14,
    lineHeight: 21,
  },

  /* Benefit Cards */
  benefitCard: {
    backgroundColor: "#1E293B",
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#334155",
  },
  benefitCardDriver: {
    backgroundColor: "#1E1B4B",
    borderColor: "#4338CA",
  },
  benefitHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  benefitIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  benefitTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#F8FAFC",
  },
  benefitTitleDriver: {
    color: "#C7D2FE",
  },
  benefitSubtitle: {
    fontSize: 13,
    color: "#94A3B8",
    marginBottom: 16,
    marginLeft: 40,
  },
  benefitList: {
    marginBottom: 20,
  },
  benefitItem: {
    fontSize: 13,
    color: "#CBD5E1",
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

  /* Sign In Link */
  signinRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: "auto",
    paddingTop: 20,
  },
  signinText: {
    fontSize: 13,
    color: "#64748B",
  },
  signinLink: {
    fontSize: 13,
    color: "#6366F1",
    fontWeight: "600",
  },
});
