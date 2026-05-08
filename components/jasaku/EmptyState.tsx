import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

export function EmptyState(): React.JSX.Element {
  return (
    <View style={styles.wrap} accessibilityLiveRegion="polite">
      <Ionicons name="search-outline" size={48} color="#CACACE" />
      <Text style={styles.title}>Jasa tidak ditemukan</Text>
      <Text style={styles.sub}>Coba kata kunci lain atau ubah kategori</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1A1A2E",
    marginTop: 8,
  },
  sub: {
    fontSize: 13,
    color: "#9496A1",
    textAlign: "center",
  },
});
