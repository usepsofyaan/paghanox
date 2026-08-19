import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ConfirmOrderModal } from "../../../components/orders/ConfirmOrderModal";
import { OrderStatusBadge } from "../../../components/orders/OrderStatusBadge";
import { RejectOrderModal } from "../../../components/orders/RejectOrderModal";
import { useConfirmOrderModal } from "../../../hooks/useConfrimOrderModal";
import { useOrders } from "../../../hooks/useOrders";
import { formatCurrency, formatDate, formatDateTime } from "../../../utils/format";

export default function OrderDetailScreen() {
  const router = useRouter();
  const { orderId } = useLocalSearchParams<{ orderId: string }>();

  // In real app, pass order through context/store. Here we use mock.
  const { orders, confirmOrder, rejectOrder, isLoading } = useOrders();
  const order = orders.find((o) => o.id === orderId);

  const { modalMode, estimatedShipping, rejectionReason, customReason, openConfirmModal, openRejectModal, closeModal, setEstimatedShipping, setRejectionReason, setCustomReason, getFinalReason } = useConfirmOrderModal();

  if (!order) {
    return (
      <View style={{ flex: 1 }}>
        <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
          <View style={styles.notFound}>
            <Text style={styles.notFoundText}>Pesanan tidak ditemukan</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const isPending = order.status === "pending";

  const handleConfirm = async () => {
    await confirmOrder({
      orderId: order.id,
      estimatedShipping: estimatedShipping.toISOString(),
    });
    closeModal();
    Alert.alert("✅ Berhasil", "Pesanan telah dikonfirmasi!");
  };

  const handleReject = async () => {
    const reason = getFinalReason();
    if (!reason) {
      Alert.alert("Perhatian", "Mohon isi alasan penolakan.");
      return;
    }
    await rejectOrder({ orderId: order.id, reason });
    closeModal();
    Alert.alert("Pesanan Ditolak", "Pembeli telah diberitahu.");
  };

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Detail Pesanan</Text>
          <Text style={styles.headerSub}>#{order.orderNumber}</Text>
        </View>
        <OrderStatusBadge status={order.status} size="sm" />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Buyer info */}
        <Section title="Informasi Pembeli">
          <InfoRow label="Nama" value={order.buyer.name} />
          <InfoRow label="No. HP" value={order.buyer.phone} />
          <InfoRow label="Waktu Pesan" value={formatDateTime(order.createdAt)} />
          <InfoRow label="Pembayaran" value={order.paymentMethod} />
        </Section>

        {/* Shipping address */}
        <Section title="Alamat Pengiriman">
          <InfoRow label="Penerima" value={order.shippingAddress.recipientName} />
          <InfoRow label="No. HP" value={order.shippingAddress.phone} />
          <InfoRow label="Alamat" value={`${order.shippingAddress.street}, ${order.shippingAddress.city}, ${order.shippingAddress.province} ${order.shippingAddress.postalCode}`} />
          {order.shippingAddress.notes && <InfoRow label="Catatan" value={order.shippingAddress.notes} />}
        </Section>

        {/* Products */}
        <Section title={`Produk (${order.products.length} item)`}>
          {order.products.map((product) => (
            <View key={product.id} style={styles.productItem}>
              <Image source={{ uri: product.imageUrl }} style={styles.productImage} />
              <View style={styles.productInfo}>
                <Text style={styles.productName}>{product.name}</Text>
                {product.variant && <Text style={styles.productVariant}>{product.variant}</Text>}
                <Text style={styles.productPrice}>
                  {formatCurrency(product.price)} × {product.quantity}
                </Text>
              </View>
              <Text style={styles.productTotal}>{formatCurrency(product.price * product.quantity)}</Text>
            </View>
          ))}

          {order.note && (
            <View style={styles.buyerNote}>
              <Text style={styles.noteLabel}>💬 Catatan pembeli:</Text>
              <Text style={styles.noteText}>{order.note}</Text>
            </View>
          )}
        </Section>

        {/* Price summary */}
        <Section title="Ringkasan Pembayaran">
          <InfoRow label="Subtotal" value={formatCurrency(order.subtotal)} />
          <InfoRow label="Ongkos Kirim" value={formatCurrency(order.shippingCost)} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatCurrency(order.total)}</Text>
          </View>
        </Section>

        {/* Rejection reason (if rejected) */}
        {order.status === "rejected" && order.rejectionReason && (
          <View style={styles.rejectionBox}>
            <Text style={styles.rejectionTitle}>Alasan Penolakan</Text>
            <Text style={styles.rejectionReason}>{order.rejectionReason}</Text>
          </View>
        )}

        {/* Estimated shipping (if confirmed) */}
        {order.status !== "pending" && order.estimatedShipping && (
          <View style={styles.estimateBox}>
            <Text style={styles.estimateLabel}>📦 Estimasi Pengiriman</Text>
            <Text style={styles.estimateDate}>{formatDate(order.estimatedShipping)}</Text>
          </View>
        )}

        <View style={{ height: isPending ? 120 : 40 }} />
      </ScrollView>

      {/* Action buttons (only for pending) */}
      {isPending && (
        <View style={styles.actionBar}>
          <TouchableOpacity style={styles.rejectBtn} onPress={openRejectModal} disabled={isLoading}>
            <Text style={styles.rejectBtnText}>✕ Tolak</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.confirmBtn} onPress={openConfirmModal} disabled={isLoading}>
            <Text style={styles.confirmBtnText}>✓ Terima Pesanan</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Modals */}
      <ConfirmOrderModal visible={modalMode === "confirm"} estimatedShipping={estimatedShipping} isLoading={isLoading} onChangeDate={setEstimatedShipping} onConfirm={handleConfirm} onCancel={closeModal} />
      <RejectOrderModal
        visible={modalMode === "reject"}
        selectedReason={rejectionReason}
        customReason={customReason}
        isLoading={isLoading}
        onSelectReason={setRejectionReason}
        onChangeCustomReason={setCustomReason}
        onReject={handleReject}
        onCancel={closeModal}
      />
    </SafeAreaView>
    </View>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },

  notFound: { flex: 1, alignItems: "center", justifyContent: "center" },
  notFoundText: { color: "#6B7280", fontSize: 15 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 56,
    paddingBottom: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  backBtn: { padding: 4 },
  backIcon: { fontSize: 22, color: "#111827" },
  headerTitle: { fontSize: 16, fontWeight: "700", color: "#111827" },
  headerSub: { fontSize: 12, color: "#6B7280", marginTop: 1 },

  scroll: { flex: 1 },
  scrollContent: { padding: 16, gap: 12 },

  section: {
    backgroundColor: "#fff",
    borderRadius: 14,
    overflow: "hidden",
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#6B7280",
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  sectionBody: { paddingHorizontal: 14, paddingBottom: 14, gap: 8 },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  infoLabel: { fontSize: 13, color: "#9CA3AF", flex: 1 },
  infoValue: { fontSize: 13, color: "#111827", fontWeight: "500", flex: 2, textAlign: "right" },

  productItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  productImage: { width: 52, height: 52, borderRadius: 8, backgroundColor: "#F3F4F6" },
  productInfo: { flex: 1 },
  productName: { fontSize: 13, fontWeight: "600", color: "#111827" },
  productVariant: { fontSize: 11, color: "#6B7280", marginTop: 2 },
  productPrice: { fontSize: 12, color: "#9CA3AF", marginTop: 2 },
  productTotal: { fontSize: 13, fontWeight: "700", color: "#111827" },

  buyerNote: {
    backgroundColor: "#F9FAFB",
    borderRadius: 10,
    padding: 10,
    marginTop: 6,
  },
  noteLabel: { fontSize: 12, color: "#6B7280", marginBottom: 3 },
  noteText: { fontSize: 13, color: "#374151" },

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: 1.5,
    borderTopColor: "#F3F4F6",
    marginTop: 4,
  },
  totalLabel: { fontSize: 15, fontWeight: "700", color: "#111827" },
  totalValue: { fontSize: 15, fontWeight: "700", color: "#111827" },

  rejectionBox: {
    backgroundColor: "#FEF2F2",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  rejectionTitle: { fontSize: 13, fontWeight: "700", color: "#DC2626", marginBottom: 4 },
  rejectionReason: { fontSize: 14, color: "#7F1D1D" },

  estimateBox: {
    backgroundColor: "#F0FDF4",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#BBF7D0",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  estimateLabel: { fontSize: 13, color: "#166534", fontWeight: "600" },
  estimateDate: { fontSize: 14, fontWeight: "700", color: "#15803D" },

  actionBar: {
    flexDirection: "row",
    gap: 10,
    padding: 16,
    paddingBottom: 32,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  rejectBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: "#EF4444",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  rejectBtnText: { fontSize: 14, fontWeight: "700", color: "#EF4444" },
  confirmBtn: {
    flex: 2,
    backgroundColor: "#22C55E",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  confirmBtnText: { fontSize: 14, fontWeight: "700", color: "#fff" },
});
