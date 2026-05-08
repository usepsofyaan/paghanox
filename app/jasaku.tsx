import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useMemo, useState } from "react";
import { ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDispatch } from "react-redux";

// Types
import { JasaItem, KategoriId, StatItem } from "../types/jasa.types";

// Constants
import { JASA_LIST, STATS } from "../constants/jasa.constants";

// Components
import { BannerPromo } from "../components/jasaku/BannerPromo";
import { EmptyState } from "../components/jasaku/EmptyState";
import { HeaderSection } from "../components/jasaku/HeaderSection";
import { JasaCard } from "../components/jasaku/JasaCard";
import { KategoriPills } from "../components/jasaku/KategoriPills";

// Redux — uncomment setelah slice siap
// import { setSelectedJasa } from '@/store/slices/jasaSlice';
// import type { AppDispatch } from '@/store';

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function JasaScreen(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch(); // Ganti dengan useDispatch<AppDispatch>() setelah store siap

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeKategori, setActiveKategori] = useState<KategoriId>("semua");

  // Filter dengan useMemo agar tidak re-compute tiap render
  const filteredJasa = useMemo<JasaItem[]>(
    () =>
      JASA_LIST.filter((j) => {
        const matchKategori = activeKategori === "semua" || j.kategori === activeKategori;
        const query = searchQuery.toLowerCase();
        const matchSearch = j.nama.toLowerCase().includes(query) || j.deskripsi.toLowerCase().includes(query);
        return matchKategori && matchSearch;
      }),
    [activeKategori, searchQuery],
  );

  const handlePilihJasa = useCallback(
    (jasa: JasaItem): void => {
      // dispatch(setSelectedJasa(jasa));
      // router.push(`/jasa/detail/${jasa.id}`);
      console.log("Pesan jasa:", jasa.nama);
    },
    [dispatch],
  );

  const handleNotifPress = useCallback((): void => {
    // router.push('/notifikasi');
  }, []);

  const handleKlaimPromo = useCallback((): void => {
    // router.push('/promo');
  }, []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F5F7" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]} keyboardShouldPersistTaps="handled">
        {/* Header + Search */}
        <HeaderSection searchQuery={searchQuery} onSearchChange={setSearchQuery} onNotifPress={handleNotifPress} />

        {/* Promo Banner */}
        <BannerPromo onKlaimPress={handleKlaimPromo} />

        {/* Stats Row */}
        <View style={styles.statsRow}>
          {STATS.map((s: StatItem, i: number) => (
            <View key={i} style={styles.statCard}>
              <Ionicons name={s.icon as any} size={20} color={s.color} />
              <Text style={styles.statVal}>{s.val}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Section Header */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Pilih Jasa</Text>
          <Text style={styles.sectionCount}>{filteredJasa.length} tersedia</Text>
        </View>

        {/* Kategori Filter */}
        <KategoriPills activeKategori={activeKategori} onKategoriChange={setActiveKategori} />

        {/* Jasa List or Empty */}
        {filteredJasa.length === 0 ? (
          <EmptyState />
        ) : (
          <View style={styles.jasaList}>
            {filteredJasa.map((item: JasaItem) => (
              <JasaCard key={item.id} item={item} onPress={handlePilihJasa} />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F7",
  },
  scrollContent: {
    paddingHorizontal: 0,
  },

  // Stats
  statsRow: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginTop: 16,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: "center",
    gap: 4,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  statVal: {
    fontSize: 15,
    fontWeight: "800",
    color: "#1A1A2E",
  },
  statLabel: {
    fontSize: 10,
    color: "#9496A1",
    textAlign: "center",
    fontWeight: "500",
  },

  // Section Header
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginTop: 22,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#1A1A2E",
    letterSpacing: -0.3,
  },
  sectionCount: {
    fontSize: 12,
    color: "#9496A1",
    fontWeight: "500",
  },

  // Jasa List
  jasaList: {
    paddingHorizontal: 20,
    gap: 14,
  },
});
