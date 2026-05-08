import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface BannerPromoProps {
  onKlaimPress?: () => void;
}

export function BannerPromo({ onKlaimPress }: BannerPromoProps): React.JSX.Element {
  return (
    <View style={styles.banner}>
      <View style={styles.bannerContent}>
        <View style={styles.bannerBadge}>
          <Text style={styles.bannerBadgeText}>PROMO</Text>
        </View>
        <Text style={styles.bannerTitle}>Pesan Sekarang,{"\n"}Diskon 20%!</Text>
        <Text style={styles.bannerSub}>Untuk pengguna baru Paghanox</Text>
        <TouchableOpacity style={styles.bannerBtn} activeOpacity={0.85} onPress={onKlaimPress} accessibilityLabel="Klaim promo diskon" accessibilityRole="button">
          <Text style={styles.bannerBtnText}>Klaim Promo</Text>
          <Ionicons name="arrow-forward" size={14} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Decorative elements */}
      <View style={styles.bannerDecor}>
        <View style={[styles.bannerCircle, { width: 120, height: 120, opacity: 0.12, bottom: -30, right: -30 }]} />
        <View style={[styles.bannerCircle, { width: 70, height: 70, opacity: 0.1, bottom: 40, right: 60 }]} />
        <Ionicons name="sparkles" size={64} color="rgba(255,255,255,0.25)" style={styles.bannerIllus} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginHorizontal: 20,
    marginTop: 12,
    marginBottom: 6,
    borderRadius: 20,
    backgroundColor: "#4361EE",
    overflow: "hidden",
    minHeight: 148,
    flexDirection: "row",
  },
  bannerContent: {
    flex: 1,
    padding: 20,
    zIndex: 1,
  },
  bannerBadge: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  bannerBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#fff",
    lineHeight: 26,
    marginBottom: 4,
  },
  bannerSub: {
    fontSize: 12,
    color: "rgba(255,255,255,0.75)",
    marginBottom: 14,
  },
  bannerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.25)",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  bannerBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 13,
  },
  bannerDecor: {
    width: 120,
    position: "relative",
    overflow: "hidden",
  },
  bannerCircle: {
    position: "absolute",
    borderRadius: 999,
    backgroundColor: "#fff",
  },
  bannerIllus: {
    position: "absolute",
    bottom: 16,
    right: 12,
  },
});
