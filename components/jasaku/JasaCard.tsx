import { Ionicons } from "@expo/vector-icons";
import React, { useRef } from "react";
import { Animated, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { JasaItem } from "../../types/jasa.types";

interface JasaCardProps {
  item: JasaItem;
  onPress: (item: JasaItem) => void;
}

export function JasaCard({ item, onPress }: JasaCardProps): React.JSX.Element {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = (): void => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
      speed: 20,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = (): void => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
      bounciness: 4,
    }).start();
  };

  const handlePress = (): void => onPress(item);

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={styles.card}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
        accessibilityLabel={`Pesan jasa ${item.nama}, mulai Rp${item.harga.toLocaleString("id-ID")}`}
        accessibilityRole="button"
      >
        {/* Left accent bar */}
        <View style={[styles.cardAccent, { backgroundColor: item.warna }]} />

        {/* Icon */}
        <View style={[styles.cardIconWrap, { backgroundColor: item.warnaLight }]}>
          <Ionicons name={item.icon as any} size={26} color={item.warna} />
        </View>

        {/* Content */}
        <View style={styles.cardContent}>
          {/* Name + Badge */}
          <View style={styles.cardTopRow}>
            <Text style={styles.cardNama} numberOfLines={1}>
              {item.nama}
            </Text>
            {item.badge !== null && item.badgeColor !== null && (
              <View style={[styles.cardBadge, { backgroundColor: `${item.badgeColor}22` }]}>
                <Text style={[styles.cardBadgeText, { color: item.badgeColor }]}>{item.badge}</Text>
              </View>
            )}
          </View>

          {/* Description */}
          <Text style={styles.cardDeskripsi} numberOfLines={2}>
            {item.deskripsi}
          </Text>

          {/* Rating + Estimasi */}
          <View style={styles.cardMeta}>
            <Ionicons name="star" size={12} color="#FFB700" />
            <Text style={styles.cardRating}>{item.rating}</Text>
            <Text style={styles.cardUlasan}>({item.ulasan.toLocaleString("id-ID")})</Text>
            <View style={styles.cardDivider} />
            <Ionicons name="time-outline" size={12} color="#9496A1" />
            <Text style={styles.cardEstimasi}>{item.estimasi}</Text>
          </View>

          {/* Price + Order Button */}
          <View style={styles.cardBottom}>
            <View>
              <Text style={styles.cardHargaLabel}>Mulai dari</Text>
              <Text style={[styles.cardHarga, { color: item.warna }]}>
                Rp{item.harga.toLocaleString("id-ID")}
                <Text style={styles.cardSatuan}>/{item.satuan}</Text>
              </Text>
            </View>
            <TouchableOpacity style={[styles.cardOrderBtn, { backgroundColor: item.warna }]} onPress={handlePress} activeOpacity={0.85} accessibilityLabel={`Pesan ${item.nama}`} accessibilityRole="button">
              <Text style={styles.cardOrderText}>Pesan</Text>
              <Ionicons name="chevron-forward" size={14} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    flexDirection: "row",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  cardAccent: {
    width: 4,
    borderTopLeftRadius: 18,
    borderBottomLeftRadius: 18,
  },
  cardIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    margin: 14,
    marginRight: 4,
    alignSelf: "center",
  },
  cardContent: {
    flex: 1,
    paddingTop: 14,
    paddingBottom: 14,
    paddingRight: 14,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  cardNama: {
    flex: 1,
    fontSize: 15,
    fontWeight: "800",
    color: "#1A1A2E",
    letterSpacing: -0.2,
  },
  cardBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  cardBadgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  cardDeskripsi: {
    fontSize: 12,
    color: "#7B7C8A",
    lineHeight: 17,
    marginBottom: 8,
  },
  cardMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 10,
  },
  cardRating: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1A1A2E",
  },
  cardUlasan: {
    fontSize: 11,
    color: "#9496A1",
  },
  cardDivider: {
    width: 1,
    height: 10,
    backgroundColor: "#E8E8EC",
    marginHorizontal: 4,
  },
  cardEstimasi: {
    fontSize: 11,
    color: "#9496A1",
  },
  cardBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardHargaLabel: {
    fontSize: 10,
    color: "#9496A1",
    fontWeight: "500",
  },
  cardHarga: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  cardSatuan: {
    fontSize: 11,
    fontWeight: "500",
    color: "#9496A1",
  },
  cardOrderBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  cardOrderText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
  },
});
