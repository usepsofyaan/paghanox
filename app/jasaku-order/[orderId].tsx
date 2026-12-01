import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth } from "@/lib/firebase";
import { listenJasaOrder } from "@/lib/services/jasaService";
import type { JasaOrder } from "@/types/jasa";

const COLORS = {
  primary: "#6366F1",
  background: "#F8FAFC",
  text: "#1E293B",
  secondaryText: "#64748B",
  white: "#FFFFFF",
};

const statusLabels: Record<JasaOrder["status"], string> = {
  pending: "Menunggu respons penyedia",
  accepted: "Pesanan diterima",
  rejected: "Pesanan ditolak",
  in_progress: "Pekerjaan sedang berlangsung",
  completed: "Pekerjaan selesai",
};

function formatRupiah(value: number) {
  return `Rp${value.toLocaleString("id-ID")}`;
}

export default function JasakuOrderScreen() {
  const router = useRouter();
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const [order, setOrder] = useState<JasaOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return listenJasaOrder(orderId, (data) => {
      setOrder(data);
      setLoading(false);
    }, (listenerError) => {
      setError(listenerError.message);
      setLoading(false);
    });
  }, [orderId]);

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  if (error || !order || order.customerId !== auth.currentUser?.uid) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.errorText}>{error ?? "Pesanan tidak ditemukan atau Anda tidak memiliki akses."}</Text>
        <TouchableOpacity onPress={() => router.replace("/jasaku")} style={styles.button}>
          <Text style={styles.buttonText}>Kembali ke Jasaku</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.content}>
        <View style={styles.iconWrap}>
          <Ionicons name="receipt-outline" size={30} color={COLORS.primary} />
        </View>
        <Text style={styles.title}>Detail pesanan</Text>
        <Text style={styles.status}>{statusLabels[order.status]}</Text>

        <View style={styles.card}>
          <Detail label="Layanan" value={order.serviceName} />
          <Detail label="Penyedia" value={order.providerName} />
          <Detail label="Harga mulai" value={formatRupiah(order.priceFrom)} />
          <Detail label="Jadwal" value={order.schedule} />
          <Detail label="Alamat" value={order.address} />
          {order.notes ? <Detail label="Catatan" value={order.notes} /> : null}
        </View>

        <Text style={styles.helper}>
          {order.status === "pending"
            ? "Penyedia akan meninjau permintaan ini. Harga akhir dikonfirmasi sebelum pekerjaan dimulai."
            : "Status pesanan diperbarui langsung oleh penyedia."}
        </Text>

        <TouchableOpacity onPress={() => router.replace("/jasaku")} style={styles.button}>
          <Text style={styles.buttonText}>Kembali ke Jasaku</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: COLORS.background },
  content: { flex: 1, padding: 22, justifyContent: "center" },
  iconWrap: { width: 62, height: 62, borderRadius: 20, backgroundColor: "#EEF2FF", alignItems: "center", justifyContent: "center", marginBottom: 16 },
  title: { color: COLORS.text, fontSize: 24, fontWeight: "800" },
  status: { color: COLORS.primary, fontSize: 15, fontWeight: "700", marginTop: 8, marginBottom: 20 },
  card: { backgroundColor: COLORS.white, borderRadius: 16, paddingHorizontal: 16, borderWidth: 1, borderColor: "#E2E8F0" },
  detailRow: { paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: "#F1F5F9" },
  detailLabel: { color: COLORS.secondaryText, fontSize: 12, marginBottom: 5 },
  detailValue: { color: COLORS.text, fontSize: 14, fontWeight: "600" },
  helper: { color: COLORS.secondaryText, fontSize: 13, lineHeight: 19, marginVertical: 18 },
  button: { minHeight: 50, borderRadius: 13, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center", paddingHorizontal: 16 },
  buttonText: { color: COLORS.white, fontWeight: "700", fontSize: 14 },
  errorText: { color: "#B91C1C", fontSize: 14, textAlign: "center" },
});
