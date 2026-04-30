import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, StyleSheet, TouchableOpacity, View } from "react-native";

export interface OrderItem {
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

interface OrderCardProps {
  item: OrderItem;
  onGiveRating?: (orderId: string) => void;
  onGiveTip?: (orderId: string) => void;
  onOrderAgain?: (order: OrderItem) => void;
  onCardPress?: (orderId: string) => void;
}

const AVATAR_COLORS: {
  bg: string;
  text: string;
}[] = [
  { bg: "#E1F5EE", text: "#0F6E56" },
  { bg: "#FAEEDA", text: "#854F0B" },
  { bg: "#E6F1FB", text: "#185FA5" },
  { bg: "#FBEAF0", text: "#99355" },
];

function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function getAvatarColor(id: string) {
  const index = parseInt(id, 10) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
}

function renderStars(rating: number): string {
  const full = Math.floor(rating);
  const empty = 5 - full;
  return "★".repeat(full) + "☆".repeat(empty);
}

export default function OrderCard({ item, onGiveRating, onGiveTip, onOrderAgain, onCardPress }: OrderCardProps) {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const avatarColor = getAvatarColor(item.id);
  const isActive = item.orderStatus === "Terima";

  const handleCardPress = () => {
    if (onCardPress) {
      onCardPress(item.id);
    } else {
      // Default navigation to detail screen
      router.push(`/pesanan-detail?orderId=${item.id}`);
    }
  };

  const handleGiveRating = () => {
    if (onGiveRating) {
      onGiveRating(item.id);
    } else {
      Alert.alert("Berikan Rating", "Berapa rating yang ingin Anda berikan?", [
        { text: "Batal", style: "cancel" },
        { text: "⭐ 1", onPress: () => Alert.alert("Berhasil", "Rating 1 bintang diberikan") },
        { text: "⭐⭐ 2", onPress: () => Alert.alert("Berhasil", "Rating 2 bintang diberikan") },
        { text: "⭐⭐⭐ 3", onPress: () => Alert.alert("Berhasil", "Rating 3 bintang diberikan") },
        { text: "⭐⭐⭐⭐ 4", onPress: () => Alert.alert("Berhasil", "Rating 4 bintang diberikan") },
        { text: "⭐⭐⭐⭐⭐ 5", onPress: () => Alert.alert("Berhasil", "Rating 5 bintang diberikan") },
      ]);
    }
  };

  const handleGiveTip = () => {
    if (onGiveTip) {
      onGiveTip(item.id);
    } else {
      Alert.alert("Berikan Tips", "Pilih nominal tips", [
        { text: "Batal", style: "cancel" },
        { text: "Rp 5.000", onPress: () => Alert.alert("Terima kasih", "Tips Rp 5.000 diberikan") },
        { text: "Rp 10.000", onPress: () => Alert.alert("Terima kasih", "Tips Rp 10.000 diberikan") },
        { text: "Rp 20.000", onPress: () => Alert.alert("Terima kasih", "Tips Rp 20.000 diberikan") },
      ]);
    }
  };

  const handleOrderAgain = () => {
    if (onOrderAgain) {
      onOrderAgain(item);
    } else {
      Alert.alert("Pesan Lagi", `Memesan kembali ${item.productName}?`, [
        { text: "Batal", style: "cancel" },
        { text: "Pesan", onPress: () => Alert.alert("Berhasil", "Ditambahkan ke keranjang") },
      ]);
    }
  };

  return (
    <TouchableOpacity activeOpacity={0.7} onPress={handleCardPress} style={{ borderRadius: 14 }}>
      <View style={[styles.card, { borderColor: colors.border, backgroundColor: colors.background }]}>
        {/* Card Header */}
        <View style={styles.cardTop}>
          <View style={styles.cardMeta}>
            {/* Restaurant Avatar + Info */}
            <View style={styles.restoInfo}>
              <View style={[styles.avatar, { backgroundColor: avatarColor.bg }]}>
                <ThemedText style={[styles.avatarText, { color: avatarColor.text }]}>{getInitials(item.restaurantName)}</ThemedText>
              </View>
              <View>
                <ThemedText style={styles.restoName}>{item.restaurantName}</ThemedText>
                <ThemedText style={styles.restoDate}>{item.purchaseDate}</ThemedText>
              </View>
            </View>

            {/* Status Pill */}
            <View style={[styles.statusPill, { backgroundColor: isActive ? "#FAEEDA" : "#EAF3DE" }]}>
              <ThemedText style={[styles.statusText, { color: isActive ? "#854F0B" : "#3B6D11" }]}>{isActive ? "Aktif" : "Selesai"}</ThemedText>
            </View>
          </View>

          {/* Divider */}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          {/* Order Row */}
          <View style={styles.orderRow}>
            {/* Food Emoji Thumbnail */}
            <View style={[styles.foodThumb, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}>
              <ThemedText style={styles.foodEmoji}>{item.emoji}</ThemedText>
            </View>

            {/* Food Info */}
            <View style={styles.foodDetail}>
              <ThemedText style={styles.foodName}>{item.productName}</ThemedText>
              <ThemedText style={styles.foodAddr} numberOfLines={1}>
                {item.address}
              </ThemedText>
              <View style={styles.ratingRow}>
                <ThemedText style={styles.stars}>{renderStars(item.restaurantRating)}</ThemedText>
                <ThemedText style={styles.ratingNum}>{item.restaurantRating}</ThemedText>
              </View>
            </View>

            {/* Price */}
            <ThemedText style={styles.price}>Rp {item.price.toLocaleString("id-ID")}</ThemedText>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={[styles.actionRow, { borderTopColor: colors.border }]}>
          <TouchableOpacity style={styles.actionBtn} onPress={handleGiveRating} activeOpacity={0.7}>
            <View style={[styles.actionIcon, { backgroundColor: "#FAEEDA" }]}>
              <IconSymbol name="star.fill" size={14} color="#BA7517" />
            </View>
            <ThemedText style={styles.actionLabel}>Beri Nilai</ThemedText>
          </TouchableOpacity>

          <View style={[styles.actionDivider, { backgroundColor: colors.border }]} />

          <TouchableOpacity style={styles.actionBtn} onPress={handleGiveTip} activeOpacity={0.7}>
            <View style={[styles.actionIcon, { backgroundColor: "#FBEAF0" }]}>
              <IconSymbol name="gift.fill" size={14} color="#993556" />
            </View>
            <ThemedText style={styles.actionLabel}>Tip</ThemedText>
          </TouchableOpacity>

          <View style={[styles.actionDivider, { backgroundColor: colors.border }]} />

          <TouchableOpacity style={styles.actionBtn} onPress={handleOrderAgain} activeOpacity={0.7}>
            <View style={[styles.actionIcon, { backgroundColor: "#EAF3DE" }]}>
              <IconSymbol name="arrow.clockwise" size={14} color="#3B6D11" />
            </View>
            <ThemedText style={styles.actionLabel}>Pesan Lagi</ThemedText>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 0.5,
    overflow: "hidden",
  },
  cardTop: {
    padding: 14,
  },
  cardMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  restoInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    flex: 1,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  avatarText: {
    fontSize: 12,
    fontWeight: "500",
  },
  restoName: {
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 2,
  },
  restoDate: {
    fontSize: 11,
    color: "#999",
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "600",
  },
  divider: {
    height: 0.5,
    marginBottom: 12,
  },
  orderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  foodThumb: {
    width: 52,
    height: 52,
    borderRadius: 10,
    borderWidth: 0.5,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  foodEmoji: {
    fontSize: 26,
  },
  foodDetail: {
    flex: 1,
    gap: 3,
  },
  foodName: {
    fontSize: 14,
    fontWeight: "500",
  },
  foodAddr: {
    fontSize: 11,
    color: "#999",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  stars: {
    fontSize: 11,
    color: "#EF9F27",
    letterSpacing: 1,
  },
  ratingNum: {
    fontSize: 11,
    color: "#888",
  },
  price: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1D9E75",
    flexShrink: 0,
  },
  actionRow: {
    flexDirection: "row",
    borderTopWidth: 0.5,
  },
  actionBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    gap: 6,
  },
  actionDivider: {
    width: 0.5,
    alignSelf: "stretch",
  },
  actionIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    fontSize: 11,
    color: "#888",
  },
});
