import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity } from "react-native";
import { KATEGORI } from "../../constants/jasa.constants";
import { Kategori, KategoriId } from "../../types/jasa.types";

interface KategoriPillsProps {
  activeKategori: KategoriId;
  onKategoriChange: (id: KategoriId) => void;
}

export function KategoriPills({ activeKategori, onKategoriChange }: KategoriPillsProps): React.JSX.Element {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.container}>
      {KATEGORI.map((k: Kategori) => {
        const isActive = activeKategori === k.id;
        return (
          <TouchableOpacity
            key={k.id}
            onPress={() => onKategoriChange(k.id)}
            style={[styles.pill, isActive && styles.pillActive]}
            activeOpacity={0.75}
            accessibilityLabel={`Filter kategori ${k.label}`}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
          >
            <Text style={[styles.pillLabel, isActive && styles.pillLabelActive]}>{k.label}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  pill: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E8E8EC",
  },
  pillActive: {
    backgroundColor: "#4361EE",
    borderColor: "#4361EE",
  },
  pillLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#7B7C8A",
  },
  pillLabelActive: {
    color: "#fff",
  },
});
