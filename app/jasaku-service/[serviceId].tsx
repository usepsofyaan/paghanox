import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth } from "@/lib/firebase";
import { createJasaOrder, listenJasaServices } from "@/lib/services/jasaService";
import type { JasaService } from "@/types/jasa";

const COLORS = {
  primary: "#6366F1",
  background: "#F8FAFC",
  text: "#1E293B",
  secondaryText: "#64748B",
  border: "#E2E8F0",
  white: "#FFFFFF",
};

function formatRupiah(value: number) {
  return `Rp${value.toLocaleString("id-ID")}`;
}

export default function JasakuServiceScreen() {
  const router = useRouter();
  const { serviceId } = useLocalSearchParams<{ serviceId: string }>();
  const [service, setService] = useState<JasaService | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [customerName, setCustomerName] = useState(auth.currentUser?.displayName ?? "");
  const [address, setAddress] = useState("");
  const [schedule, setSchedule] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return listenJasaServices((services) => {
      setService(services.find((item) => item.id === serviceId) ?? null);
      setLoading(false);
    }, (listenerError) => {
      setError(listenerError.message);
      setLoading(false);
    });
  }, [serviceId]);

  const handleSubmit = async () => {
    if (!auth.currentUser) {
      Alert.alert("Masuk diperlukan", "Silakan masuk untuk membuat pesanan.");
      router.push("/signin");
      return;
    }
    if (!service || !customerName.trim() || !address.trim() || !schedule.trim()) {
      Alert.alert("Data belum lengkap", "Isi nama, alamat layanan, dan jadwal yang diinginkan.");
      return;
    }

    try {
      setSubmitting(true);
      const orderId = await createJasaOrder({
        service,
        customerName,
        address,
        schedule,
        notes,
      });
      router.replace({ pathname: "/jasaku-order/[orderId]", params: { orderId } });
    } catch (submitError) {
      Alert.alert(
        "Pesanan gagal dibuat",
        submitError instanceof Error ? submitError.message : "Terjadi kesalahan saat menyimpan pesanan.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  if (error || !service) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.errorText}>{error ?? "Layanan tidak ditemukan atau sudah tidak aktif."}</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>Kembali</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => router.back()} style={styles.backLink}>
          <Ionicons name="arrow-back" size={20} color={COLORS.text} />
          <Text style={styles.backLinkText}>Kembali ke Jasaku</Text>
        </TouchableOpacity>

        <Text style={styles.title}>{service.name}</Text>
        <Text style={styles.provider}>Penyedia: {service.providerName}</Text>
        <Text style={styles.description}>{service.description}</Text>

        <View style={styles.priceCard}>
          <Text style={styles.label}>Harga mulai</Text>
          <Text style={styles.price}>{formatRupiah(service.priceFrom)}</Text>
          <Text style={styles.helper}>Harga akhir dikonfirmasi oleh penyedia sebelum pekerjaan dimulai.</Text>
        </View>

        <Text style={styles.sectionTitle}>Detail permintaan</Text>
        <Text style={styles.label}>Nama pemesan</Text>
        <TextInput
          value={customerName}
          onChangeText={setCustomerName}
          placeholder="Nama lengkap"
          style={styles.input}
          accessibilityLabel="Nama pemesan"
        />
        <Text style={styles.label}>Alamat layanan</Text>
        <TextInput
          value={address}
          onChangeText={setAddress}
          placeholder="Alamat lengkap lokasi layanan"
          style={[styles.input, styles.multiline]}
          multiline
          accessibilityLabel="Alamat layanan"
        />
        <Text style={styles.label}>Jadwal yang diinginkan</Text>
        <TextInput
          value={schedule}
          onChangeText={setSchedule}
          placeholder="Contoh: 25 Nov 2026, pukul 10.00"
          style={styles.input}
          accessibilityLabel="Jadwal layanan"
        />
        <Text style={styles.label}>Catatan tambahan (opsional)</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Ceritakan kebutuhan atau kondisi pekerjaan"
          style={[styles.input, styles.multiline]}
          multiline
          accessibilityLabel="Catatan tambahan"
        />

        <TouchableOpacity
          style={[styles.submitButton, submitting && styles.disabledButton]}
          onPress={handleSubmit}
          disabled={submitting}
          accessibilityRole="button"
        >
          {submitting ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.submitButtonText}>Kirim permintaan</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.background, padding: 24 },
  content: { padding: 20, paddingBottom: 40 },
  backLink: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 22 },
  backLinkText: { color: COLORS.text, fontSize: 14, fontWeight: "600" },
  title: { color: COLORS.text, fontSize: 24, fontWeight: "800" },
  provider: { color: COLORS.secondaryText, fontSize: 14, marginTop: 6 },
  description: { color: COLORS.text, fontSize: 14, lineHeight: 21, marginTop: 14 },
  priceCard: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, borderRadius: 16, padding: 16, marginVertical: 22 },
  label: { color: COLORS.secondaryText, fontSize: 13, fontWeight: "600", marginBottom: 7 },
  price: { color: COLORS.primary, fontSize: 22, fontWeight: "800" },
  helper: { color: COLORS.secondaryText, fontSize: 12, lineHeight: 18, marginTop: 7 },
  sectionTitle: { color: COLORS.text, fontSize: 18, fontWeight: "700", marginBottom: 16 },
  input: { minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.white, paddingHorizontal: 13, paddingVertical: 12, color: COLORS.text, marginBottom: 16 },
  multiline: { minHeight: 86, textAlignVertical: "top" },
  submitButton: { height: 52, borderRadius: 13, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center", marginTop: 8 },
  disabledButton: { opacity: 0.65 },
  submitButtonText: { color: COLORS.white, fontSize: 15, fontWeight: "700" },
  errorText: { color: "#B91C1C", fontSize: 14, textAlign: "center" },
  backButton: { marginTop: 16, padding: 12 },
  backButtonText: { color: COLORS.primary, fontWeight: "700" },
});
