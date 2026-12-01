import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { get, ref } from "firebase/database";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "@/lib/firebase";
import { listenJasaOrders, updateJasaOrderStatus } from "@/lib/services/jasaService";
import type { JasaOrder, JasaOrderStatus } from "@/types/jasa";

const COLORS = {
  primary: "#6366F1",
  background: "#F8FAFC",
  text: "#1E293B",
  secondaryText: "#64748B",
  white: "#FFFFFF",
};

const statusLabels: Record<JasaOrderStatus, string> = {
  pending: "Menunggu respons",
  accepted: "Diterima",
  rejected: "Ditolak",
  in_progress: "Sedang dikerjakan",
  completed: "Selesai",
};

export default function JasaProviderScreen() {
  const router = useRouter();
  const [orders, setOrders] = useState<JasaOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [workingOrderId, setWorkingOrderId] = useState<string | null>(null);
  const providerId = auth.currentUser?.uid;

  useEffect(() => {
    if (!providerId) {
      setLoading(false);
      setError("Silakan masuk dengan akun penyedia jasa.");
      return;
    }

    let active = true;
    let unsubscribe: (() => void) | undefined;
    const loadProviderOrders = async () => {
      try {
        const userSnapshot = await get(ref(db, `users/${providerId}`));
        if (!active) return;
        const role = userSnapshot.val()?.role;
        if (!userSnapshot.exists() || (role !== "jasa" && role !== "seller")) {
          setLoading(false);
          setError("Halaman ini hanya untuk penyedia jasa.");
          return;
        }

        unsubscribe = listenJasaOrders("providerId", providerId, (data) => {
          setOrders(data);
          setLoading(false);
        }, (listenerError) => {
          setError(listenerError.message);
          setLoading(false);
        });
      } catch (loadError) {
        if (!active) return;
        setError(loadError instanceof Error ? loadError.message : "Gagal memuat pesanan.");
        setLoading(false);
      }
    };

    void loadProviderOrders();
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [providerId]);

  const changeStatus = async (order: JasaOrder, status: JasaOrderStatus) => {
    if (!providerId) return;
    try {
      setWorkingOrderId(order.id);
      await updateJasaOrderStatus(order.id, providerId, status);
    } catch (actionError) {
      Alert.alert(
        "Status tidak dapat diperbarui",
        actionError instanceof Error ? actionError.message : "Terjadi kesalahan saat memperbarui pesanan.",
      );
    } finally {
      setWorkingOrderId(null);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Pesanan Jasaku</Text>
            <Text style={styles.subtitle}>Kelola permintaan layanan dari pelanggan</Text>
          </View>
          <TouchableOpacity style={styles.addButton} onPress={() => router.push("/jasa-provider/add-service")}>
            <Ionicons name="add" size={18} color={COLORS.white} />
            <Text style={styles.addButtonText}>Layanan</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={styles.loading} />
        ) : error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : orders.length === 0 ? (
          <Text style={styles.emptyText}>Belum ada pesanan Jasaku.</Text>
        ) : (
          orders.map((order) => (
            <View key={order.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.serviceName}>{order.serviceName}</Text>
                <Text style={styles.status}>{statusLabels[order.status]}</Text>
              </View>
              <Text style={styles.customer}>Pemesan: {order.customerName}</Text>
              <Text style={styles.detail}>Jadwal: {order.schedule}</Text>
              <Text style={styles.detail}>Alamat: {order.address}</Text>
              {order.notes ? <Text style={styles.detail}>Catatan: {order.notes}</Text> : null}
              <Text style={styles.price}>Harga mulai Rp{order.priceFrom.toLocaleString("id-ID")}</Text>

              {order.status === "pending" && (
                <View style={styles.actions}>
                  <ActionButton
                    label="Tolak"
                    color="#DC2626"
                    disabled={workingOrderId === order.id}
                    onPress={() => changeStatus(order, "rejected")}
                  />
                  <ActionButton
                    label="Terima"
                    color={COLORS.primary}
                    disabled={workingOrderId === order.id}
                    onPress={() => changeStatus(order, "accepted")}
                  />
                </View>
              )}
              {order.status === "accepted" && (
                <ActionButton
                  label="Mulai pekerjaan"
                  color={COLORS.primary}
                  disabled={workingOrderId === order.id}
                  onPress={() => changeStatus(order, "in_progress")}
                />
              )}
              {order.status === "in_progress" && (
                <ActionButton
                  label="Tandai selesai"
                  color="#059669"
                  disabled={workingOrderId === order.id}
                  onPress={() => changeStatus(order, "completed")}
                />
              )}
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function ActionButton({
  label,
  color,
  disabled,
  onPress,
}: {
  label: string;
  color: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.actionButton, { backgroundColor: color }, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
    >
      {disabled ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.actionText}>{label}</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingBottom: 36 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 22 },
  title: { color: COLORS.text, fontSize: 23, fontWeight: "800" },
  subtitle: { color: COLORS.secondaryText, fontSize: 12, marginTop: 5 },
  addButton: { backgroundColor: COLORS.primary, borderRadius: 11, paddingHorizontal: 11, paddingVertical: 9, flexDirection: "row", alignItems: "center", gap: 4 },
  addButtonText: { color: COLORS.white, fontWeight: "700", fontSize: 12 },
  loading: { marginTop: 40 },
  emptyText: { color: COLORS.secondaryText, textAlign: "center", paddingVertical: 36 },
  errorText: { color: "#B91C1C", paddingVertical: 24 },
  card: { backgroundColor: COLORS.white, borderRadius: 16, padding: 15, marginBottom: 12, borderWidth: 1, borderColor: "#E2E8F0" },
  cardHeader: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 8 },
  serviceName: { flex: 1, color: COLORS.text, fontSize: 16, fontWeight: "700" },
  status: { color: COLORS.primary, fontSize: 12, fontWeight: "700" },
  customer: { color: COLORS.text, fontSize: 13, fontWeight: "600", marginTop: 12 },
  detail: { color: COLORS.secondaryText, fontSize: 12, lineHeight: 18, marginTop: 6 },
  price: { color: COLORS.primary, fontWeight: "700", fontSize: 13, marginTop: 10 },
  actions: { flexDirection: "row", gap: 10, marginTop: 14 },
  actionButton: { flex: 1, minHeight: 42, borderRadius: 10, alignItems: "center", justifyContent: "center", marginTop: 14, paddingHorizontal: 12 },
  actionText: { color: COLORS.white, fontSize: 13, fontWeight: "700" },
  disabled: { opacity: 0.6 },
});
