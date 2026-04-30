import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";

interface OrderDetail {
  id: string;
  productName: string;
  address: string;
  purchaseDate: string;
  emoji: string;
  price: number;
  restaurantRating: number;
  orderStatus: "Terima" | "Selesai";
  restaurantName: string;
}

// Mock data - dalam aplikasi real, data ini akan datang dari API
const MOCK_ORDER_DETAILS: { [key: string]: OrderDetail } = {
  "1": {
    id: "1",
    productName: "Nasi Kuning",
    address: "Jl. Merdeka No. 123, Jakarta",
    purchaseDate: "29 April 2026",
    emoji: "🍚",
    price: 45000,
    restaurantRating: 4.5,
    orderStatus: "Terima",
    restaurantName: "Restoran Mak Ijah",
  },
  "2": {
    id: "2",
    productName: "Gado-Gado",
    address: "Jl. Sultan Iskandar No. 456, Bandung",
    purchaseDate: "28 April 2026",
    emoji: "🥗",
    price: 35000,
    restaurantRating: 4.8,
    orderStatus: "Selesai",
    restaurantName: "Rumah Makan Nyoman",
  },
  "3": {
    id: "3",
    productName: "Soto Ayam",
    address: "Jl. Kartini No. 789, Surabaya",
    purchaseDate: "27 April 2026",
    emoji: "🍜",
    price: 28000,
    restaurantRating: 4.3,
    orderStatus: "Selesai",
    restaurantName: "Warung Soto Tradisional",
  },
};

function renderStars(rating: number): string {
  const full = Math.floor(rating);
  const empty = 5 - full;
  return "★".repeat(full) + "☆".repeat(empty);
}

export default function PesananDetailScreen() {
  const router = useRouter();
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const orderData = orderId ? MOCK_ORDER_DETAILS[orderId] : null;
  const [isRated, setIsRated] = useState(false);

  if (!orderData) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <IconSymbol name="chevron.left" size={24} color={colors.text} />
          </TouchableOpacity>
          <ThemedText style={styles.headerTitle}>Rincian Pesanan</ThemedText>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.emptyContainer}>
          <ThemedText style={styles.emptyText}>Pesanan tidak ditemukan</ThemedText>
        </View>
      </ThemedView>
    );
  }

  const isActive = orderData.orderStatus === "Terima";

  const handleGiveRating = () => {
    Alert.alert("Berikan Rating", "Berapa rating yang ingin Anda berikan?", [
      { text: "Batal", style: "cancel" },
      {
        text: "⭐ 1",
        onPress: () => {
          setIsRated(true);
          Alert.alert("Berhasil", "Rating 1 bintang diberikan");
        },
      },
      {
        text: "⭐⭐ 2",
        onPress: () => {
          setIsRated(true);
          Alert.alert("Berhasil", "Rating 2 bintang diberikan");
        },
      },
      {
        text: "⭐⭐⭐ 3",
        onPress: () => {
          setIsRated(true);
          Alert.alert("Berhasil", "Rating 3 bintang diberikan");
        },
      },
      {
        text: "⭐⭐⭐⭐ 4",
        onPress: () => {
          setIsRated(true);
          Alert.alert("Berhasil", "Rating 4 bintang diberikan");
        },
      },
      {
        text: "⭐⭐⭐⭐⭐ 5",
        onPress: () => {
          setIsRated(true);
          Alert.alert("Berhasil", "Rating 5 bintang diberikan");
        },
      },
    ]);
  };

  const handleGiveTip = () => {
    Alert.alert("Berikan Tips", "Pilih nominal tips", [
      { text: "Batal", style: "cancel" },
      {
        text: "Rp 5.000",
        onPress: () => Alert.alert("Terima kasih", "Tips Rp 5.000 diberikan"),
      },
      {
        text: "Rp 10.000",
        onPress: () => Alert.alert("Terima kasih", "Tips Rp 10.000 diberikan"),
      },
      {
        text: "Rp 20.000",
        onPress: () => Alert.alert("Terima kasih", "Tips Rp 20.000 diberikan"),
      },
    ]);
  };

  const handleOrderAgain = () => {
    Alert.alert("Pesan Lagi", `Memesan kembali ${orderData.productName}?`, [
      { text: "Batal", style: "cancel" },
      { text: "Pesan", onPress: () => Alert.alert("Berhasil", "Ditambahkan ke keranjang") },
    ]);
  };

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={24} color={colors.text} />
        </TouchableOpacity>
        <ThemedText style={styles.headerTitle}>Rincian Pesanan</ThemedText>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Status Section */}
        <View style={[styles.section, { borderColor: colors.border }]}>
          <View style={[styles.statusBadge, { backgroundColor: isActive ? "#FAEEDA" : "#EAF3DE" }]}>
            <ThemedText style={[styles.statusText, { color: isActive ? "#854F0B" : "#3B6D11" }]}>{isActive ? "Status: Aktif" : "Status: Selesai"}</ThemedText>
          </View>
          <ThemedText style={styles.sectionDate}>{orderData.purchaseDate}</ThemedText>
        </View>

        {/* Restaurant Info */}
        <View style={[styles.section, { borderColor: colors.border }]}>
          <ThemedText style={styles.sectionTitle}>Informasi Restoran</ThemedText>
          <View style={styles.infoRow}>
            <ThemedText style={styles.label}>Nama Restoran:</ThemedText>
            <ThemedText style={styles.value}>{orderData.restaurantName}</ThemedText>
          </View>
          <View style={styles.infoRow}>
            <ThemedText style={styles.label}>Rating:</ThemedText>
            <View style={styles.ratingContainer}>
              <ThemedText style={styles.ratingStars}>{renderStars(orderData.restaurantRating)}</ThemedText>
              <ThemedText style={styles.ratingValue}>{orderData.restaurantRating}</ThemedText>
            </View>
          </View>
        </View>

        {/* Product Details */}
        <View style={[styles.section, { borderColor: colors.border }]}>
          <ThemedText style={styles.sectionTitle}>Detail Produk</ThemedText>
          <View style={styles.productContainer}>
            <View style={[styles.productEmoji, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}>
              <ThemedText style={styles.emoji}>{orderData.emoji}</ThemedText>
            </View>
            <View style={styles.productInfo}>
              <ThemedText style={styles.productName}>{orderData.productName}</ThemedText>
              <ThemedText style={styles.productPrice}>Rp {orderData.price.toLocaleString("id-ID")}</ThemedText>
            </View>
          </View>
        </View>

        {/* Delivery Address */}
        <View style={[styles.section, { borderColor: colors.border }]}>
          <ThemedText style={styles.sectionTitle}>Alamat Pengiriman</ThemedText>
          <View style={styles.addressBox}>
            <IconSymbol name="location.fill" size={16} color="#FF6B6B" />
            <ThemedText style={styles.addressText}>{orderData.address}</ThemedText>
          </View>
        </View>

        {/* Order Summary */}
        <View style={[styles.section, { borderColor: colors.border }]}>
          <ThemedText style={styles.sectionTitle}>Ringkasan Pesanan</ThemedText>
          <View style={styles.summaryRow}>
            <ThemedText style={styles.summaryLabel}>Subtotal:</ThemedText>
            <ThemedText style={styles.summaryValue}>Rp {orderData.price.toLocaleString("id-ID")}</ThemedText>
          </View>
          <View style={styles.summaryRow}>
            <ThemedText style={styles.summaryLabel}>Ongkos Kirim:</ThemedText>
            <ThemedText style={styles.summaryValue}>Rp 10.000</ThemedText>
          </View>
          <View style={[styles.summaryRow, styles.summaryDivider]}>
            <ThemedText style={styles.summaryLabel}>Diskon:</ThemedText>
            <ThemedText style={[styles.summaryValue, { color: "#4CAF50" }]}>-Rp 5.000</ThemedText>
          </View>
          <View style={styles.summaryRow}>
            <ThemedText style={styles.totalLabel}>Total:</ThemedText>
            <ThemedText style={styles.totalValue}>Rp {(orderData.price + 10000 - 5000).toLocaleString("id-ID")}</ThemedText>
          </View>
        </View>

        {/* Timeline / Status Tracking */}
        <View style={[styles.section, { borderColor: colors.border }]}>
          <ThemedText style={styles.sectionTitle}>Status Pesanan</ThemedText>
          <View style={styles.timeline}>
            <View style={styles.timelineItem}>
              <View style={[styles.timelineDot, { backgroundColor: "#4CAF50" }]} />
              <View style={styles.timelineContent}>
                <ThemedText style={styles.timelineTitle}>Pesanan Dikonfirmasi</ThemedText>
                <ThemedText style={styles.timelineTime}>29 April, 10:30</ThemedText>
              </View>
            </View>
            <View style={styles.timelineItem}>
              <View style={[styles.timelineDot, { backgroundColor: "#4CAF50" }]} />
              <View style={styles.timelineContent}>
                <ThemedText style={styles.timelineTitle}>Pesanan Sedang Dipersiapkan</ThemedText>
                <ThemedText style={styles.timelineTime}>29 April, 10:45</ThemedText>
              </View>
            </View>
            <View style={styles.timelineItem}>
              <View style={[styles.timelineDot, { backgroundColor: isActive ? "#FFA500" : "#4CAF50" }]} />
              <View style={styles.timelineContent}>
                <ThemedText style={styles.timelineTitle}>{isActive ? "Sedang Dalam Perjalanan" : "Pesanan Diterima"}</ThemedText>
                <ThemedText style={styles.timelineTime}>{isActive ? "29 April, 11:00" : "29 April, 11:30"}</ThemedText>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Buttons */}
      <View style={[styles.bottomActions, { borderTopColor: colors.border }]}>
        {!isRated && isActive && (
          <TouchableOpacity style={[styles.actionButton, styles.ratingButton]} onPress={handleGiveRating}>
            <IconSymbol name="star.fill" size={18} color="#BA7517" />
            <ThemedText style={styles.actionButtonText}>Beri Nilai</ThemedText>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={[styles.actionButton, styles.tipButton]} onPress={handleGiveTip}>
          <IconSymbol name="gift.fill" size={18} color="#993556" />
          <ThemedText style={styles.actionButtonText}>Berikan Tips</ThemedText>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionButton, styles.reorderButton]} onPress={handleOrderAgain}>
          <IconSymbol name="arrow.clockwise" size={18} color="#3B6D11" />
          <ThemedText style={styles.actionButtonText}>Pesan Lagi</ThemedText>
        </TouchableOpacity>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingBottom: 100,
  },

  /* Sections */
  section: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 0.5,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 12,
  },
  sectionDate: {
    fontSize: 12,
    color: "#999",
    marginTop: 8,
  },

  /* Status */
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },

  /* Info Rows */
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  label: {
    fontSize: 13,
    color: "#666",
    flex: 1,
  },
  value: {
    fontSize: 13,
    fontWeight: "500",
    flex: 1,
    textAlign: "right",
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flex: 1,
    justifyContent: "flex-end",
  },
  ratingStars: {
    fontSize: 12,
    color: "#EF9F27",
    letterSpacing: 1,
  },
  ratingValue: {
    fontSize: 13,
    fontWeight: "500",
  },

  /* Product */
  productContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  productEmoji: {
    width: 70,
    height: 70,
    borderRadius: 12,
    borderWidth: 0.5,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: {
    fontSize: 36,
  },
  productInfo: {
    flex: 1,
    gap: 4,
  },
  productName: {
    fontSize: 14,
    fontWeight: "500",
  },
  productPrice: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1D9E75",
  },

  /* Address */
  addressBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#FFF0F0",
    borderRadius: 8,
  },
  addressText: {
    fontSize: 13,
    color: "#333",
    flex: 1,
    lineHeight: 18,
  },

  /* Summary */
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  summaryDivider: {
    paddingBottom: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: "#eee",
  },
  summaryLabel: {
    fontSize: 13,
    color: "#666",
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: "500",
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  totalValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1D9E75",
  },

  /* Timeline */
  timeline: {
    gap: 12,
  },
  timelineItem: {
    flexDirection: "row",
    gap: 12,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 4,
    flexShrink: 0,
  },
  timelineContent: {
    flex: 1,
    gap: 2,
  },
  timelineTitle: {
    fontSize: 13,
    fontWeight: "500",
  },
  timelineTime: {
    fontSize: 12,
    color: "#999",
  },

  /* Bottom Actions */
  bottomActions: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 0.5,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    gap: 6,
    borderWidth: 1,
  },
  ratingButton: {
    backgroundColor: "#FFF3E0",
    borderColor: "#FFB74D",
  },
  tipButton: {
    backgroundColor: "#FCE4EC",
    borderColor: "#F48FB1",
  },
  reorderButton: {
    backgroundColor: "#E8F5E9",
    borderColor: "#81C784",
  },
  actionButtonText: {
    fontSize: 11,
    fontWeight: "600",
  },

  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
  },
});
