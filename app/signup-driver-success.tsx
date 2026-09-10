import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function SignupDriverSuccessScreen() {
  const router = useRouter();

  return (
    <View style={styles.root}>
      {/* Content */}
      <View style={styles.content}>
        {/* Success Icon */}
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>✅</Text>
        </View>

        {/* Title */}
        <Text style={styles.title}>Pendaftaran{'\n'}Berhasil!</Text>

        {/* Subtitle */}
        <Text style={styles.subtitle}>
          Selamat! Pendaftaran driver Paghanox{'\n'}Anda sedang dalam proses verifikasi.
        </Text>

        {/* Status Card */}
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <View style={styles.statusDot} />
            <Text style={styles.statusLabel}>STATUS VERIFIKASI</Text>
          </View>
          <Text style={styles.statusValue}>⏳ Menunggu Ditinjau</Text>
          <Text style={styles.statusDesc}>
            Dokumen Anda sedang diverifikasi oleh tim Paghanox. Proses ini biasanya memakan waktu 1x24 jam.
          </Text>
        </View>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>📋 Yang perlu Anda ketahui:</Text>
          <View style={styles.infoList}>
            <Text style={styles.infoItem}>• Anda akan menerima notifikasi setelah verifikasi selesai</Text>
            <Text style={styles.infoItem}>• Pastikan email dan nomor HP aktif untuk menerima informasi</Text>
            <Text style={styles.infoItem}>• Anda bisa cek status pendaftaran di menu profil</Text>
          </View>
        </View>

        {/* Next Steps */}
        <View style={styles.nextSteps}>
          <Text style={styles.nextStepsTitle}>📌 Langkah Selanjutnya</Text>
          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Tunggu Verifikasi</Text>
              <Text style={styles.stepDesc}>Tim kami akan memverifikasi dokumen Anda</Text>
            </View>
          </View>
          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Terima Notifikasi</Text>
              <Text style={styles.stepDesc}>Anda akan mendapat email/push notification</Text>
            </View>
          </View>
          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Mulai Menghasilkan</Text>
              <Text style={styles.stepDesc}>Aktifkan akun dan mulai terima order</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.btnSecondary}
          onPress={() => router.push("/")}
          activeOpacity={0.85}
        >
          <Text style={styles.btnSecondaryText}>Kembali ke Beranda</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnPrimary}
          onPress={() => router.replace("/(driver)")}
          activeOpacity={0.85}
        >
          <Text style={styles.btnPrimaryText}>Mulai Mengemudi</Text>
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
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
  },

  /* Icon */
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 24,
  },
  icon: {
    fontSize: 40,
  },

  /* Title */
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: "#F8FAFC",
    textAlign: "center",
    lineHeight: 40,
    marginBottom: 12,
  },

  /* Subtitle */
  subtitle: {
    fontSize: 15,
    color: "#94A3B8",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 28,
  },

  /* Status Card */
  statusCard: {
    backgroundColor: "#FEF3C7",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  statusHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#F59E0B",
    marginRight: 8,
  },
  statusLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#92400E",
    letterSpacing: 0.5,
  },
  statusValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#92400E",
    marginBottom: 8,
  },
  statusDesc: {
    fontSize: 13,
    color: "#A16207",
    lineHeight: 20,
  },

  /* Info Box */
  infoBox: {
    backgroundColor: "#1E293B",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#F8FAFC",
    marginBottom: 12,
  },
  infoList: {
    gap: 8,
  },
  infoItem: {
    fontSize: 13,
    color: "#94A3B8",
    lineHeight: 20,
  },

  /* Next Steps */
  nextSteps: {
    marginTop: 4,
  },
  nextStepsTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#F8FAFC",
    marginBottom: 16,
  },
  step: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#6366F1",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  stepNumberText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#fff",
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#F8FAFC",
    marginBottom: 2,
  },
  stepDesc: {
    fontSize: 12,
    color: "#64748B",
  },

  /* Buttons */
  buttonContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    gap: 12,
  },
  btnSecondary: {
    backgroundColor: "#1E293B",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  btnSecondaryText: {
    color: "#F8FAFC",
    fontSize: 15,
    fontWeight: "600",
  },
  btnPrimary: {
    backgroundColor: "#6366F1",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  btnPrimaryText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
});
