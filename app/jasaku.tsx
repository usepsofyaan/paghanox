import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  listenJasaCategories,
  listenJasaProviders,
  listenJasaServices,
} from "@/lib/services/jasaService";
import type { JasaCategory, JasaProvider, JasaService } from "@/types/jasa";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

type CategoryTheme = {
  icon: IconName;
  color: string;
  backgroundColor: string;
};

const COLORS = {
  primary: "#6366F1",
  background: "#F8FAFC",
  text: "#1E293B",
  secondaryText: "#64748B",
  border: "#E2E8F0",
  white: "#FFFFFF",
  green: "#059669",
};

const categoryThemes: Record<string, CategoryTheme> = {
  kebersihan: { icon: "sparkles-outline", color: "#0891B2", backgroundColor: "#CFFAFE" },
  kendaraan: { icon: "car-outline", color: "#4F46E5", backgroundColor: "#E0E7FF" },
  pindahan: { icon: "cube-outline", color: "#7C3AED", backgroundColor: "#EDE9FE" },
  tukang: { icon: "hammer-outline", color: "#C2410C", backgroundColor: "#FFEDD5" },
};

const defaultCategoryTheme: CategoryTheme = {
  icon: "construct-outline",
  color: "#6366F1",
  backgroundColor: "#EEF2FF",
};

function formatRupiah(value: number) {
  return `Rp${value.toLocaleString("id-ID")}`;
}

export default function JasakuScreen() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [categories, setCategories] = useState<JasaCategory[]>([]);
  const [services, setServices] = useState<JasaService[]>([]);
  const [providers, setProviders] = useState<JasaProvider[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingServices, setLoadingServices] = useState(true);
  const [loadingProviders, setLoadingProviders] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribeCategories = listenJasaCategories((data) => {
      setCategories(data);
      setLoadingCategories(false);
    }, (error) => {
      setLoadError(error.message);
      setLoadingCategories(false);
    });
    const unsubscribeServices = listenJasaServices((data) => {
      setServices(data);
      setLoadingServices(false);
    }, (error) => {
      setLoadError(error.message);
      setLoadingServices(false);
    });
    const unsubscribeProviders = listenJasaProviders((data) => {
      setProviders(data);
      setLoadingProviders(false);
    }, (error) => {
      setLoadError(error.message);
      setLoadingProviders(false);
    });

    return () => {
      unsubscribeCategories();
      unsubscribeServices();
      unsubscribeProviders();
    };
  }, []);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredServices = useMemo(() => {
    return services
      .filter((service) => !selectedCategory || service.categoryId === selectedCategory)
      .filter((service) => {
        if (!normalizedQuery) return true;
        return (
          service.name.toLowerCase().includes(normalizedQuery) ||
          service.description.toLowerCase().includes(normalizedQuery) ||
          service.providerName.toLowerCase().includes(normalizedQuery)
        );
      })
      .sort((a, b) => (b.orders ?? 0) - (a.orders ?? 0));
  }, [normalizedQuery, selectedCategory, services]);

  const filteredProviders = useMemo(() => {
    return providers
      .filter((partner) => partner.active)
      .filter((partner) => !selectedCategory || partner.serviceCategoryIds.includes(selectedCategory))
      .filter((partner) => {
        if (!normalizedQuery) return true;
        return (
          partner.displayName.toLowerCase().includes(normalizedQuery) ||
          partner.area.toLowerCase().includes(normalizedQuery)
        );
      })
      .sort((a, b) => (b.completedJobs ?? 0) - (a.completedJobs ?? 0));
  }, [normalizedQuery, selectedCategory, providers]);

  const selectedCategoryName = categories.find((category) => category.id === selectedCategory)?.name;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={21} color={COLORS.secondaryText} />
          <TextInput value={query} onChangeText={setQuery} placeholder="Cari jasa atau masalahmu" placeholderTextColor="#94A3B8" style={styles.searchInput} returnKeyType="search" accessibilityLabel="Cari jasa" />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery("")} accessibilityLabel="Hapus pencarian">
              <Ionicons name="close-circle" size={20} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Kategori layanan</Text>
          {selectedCategory && (
            <TouchableOpacity onPress={() => setSelectedCategory(null)}>
              <Text style={styles.linkText}>Reset</Text>
            </TouchableOpacity>
          )}
        </View>

        {loadingCategories ? (
          <ActivityIndicator size="small" color={COLORS.primary} style={styles.loading} />
        ) : categories.length > 0 ? (
          <View style={styles.categoryGrid}>
            {categories.map((category) => {
              const isSelected = selectedCategory === category.id;
              const theme = categoryThemes[category.id] ?? defaultCategoryTheme;
              return (
                <TouchableOpacity
                  key={category.id}
                  style={[styles.categoryItem, isSelected && styles.categoryItemSelected]}
                  onPress={() => setSelectedCategory(isSelected ? null : category.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                >
                  <View style={[styles.categoryIcon, { backgroundColor: theme.backgroundColor }]}>
                    <Ionicons name={theme.icon} size={23} color={theme.color} />
                  </View>
                  <Text style={styles.categoryName}>{category.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          <Text style={styles.emptyText}>Kategori jasa belum tersedia.</Text>
        )}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Paling sering dipesan</Text>
            <Text style={styles.sectionSubtitle}>Pilihan populer di sekitar kamu</Text>
          </View>
          <Ionicons name="trending-up-outline" size={20} color={COLORS.primary} />
        </View>

        {loadingServices ? (
          <ActivityIndicator size="small" color={COLORS.primary} style={styles.loading} />
        ) : filteredServices.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.popularList}>
            {filteredServices.map((service) => (
              <TouchableOpacity
                key={service.id}
                style={styles.serviceCard}
                accessibilityRole="button"
                onPress={() => router.push({ pathname: "/jasaku-service/[serviceId]", params: { serviceId: service.id } })}
              >
                <View style={styles.serviceIcon}>
                  <Ionicons
                    name={categoryThemes[service.categoryId]?.icon ?? defaultCategoryTheme.icon}
                    size={24}
                    color={COLORS.primary}
                  />
                </View>
                <Text style={styles.serviceName}>{service.name}</Text>
                <Text style={styles.serviceDescription} numberOfLines={1}>
                  {service.providerName} · {service.description}
                </Text>
                <View style={styles.serviceFooter}>
                  <Text style={styles.priceText}>Mulai {formatRupiah(service.priceFrom)}</Text>
                  <Text style={styles.orderText}>
                    {categories.find((category) => category.id === service.categoryId)?.name}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : (
          <Text style={styles.emptyText}>Layanan belum ditemukan.</Text>
        )}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Penyedia jasa</Text>
            <Text style={styles.sectionSubtitle}>{selectedCategoryName ? `Penyedia ${selectedCategoryName.toLowerCase()}` : "Penyedia jasa aktif"}</Text>
          </View>
        </View>

        {loadingProviders ? (
          <ActivityIndicator size="small" color={COLORS.primary} style={styles.loading} />
        ) : filteredProviders.length > 0 ? (
          filteredProviders.map((partner) => (
            <View key={partner.id} style={styles.partnerCard}>
              <View style={styles.partnerAvatar}>
                <Ionicons name="person-outline" size={25} color={COLORS.primary} />
              </View>
              <View style={styles.partnerInfo}>
                <View style={styles.partnerNameRow}>
                  <Text style={styles.partnerName}>{partner.displayName}</Text>
                  {typeof partner.rating === "number" && (
                    <>
                      <Ionicons name="star" size={14} color="#F59E0B" />
                      <Text style={styles.ratingText}>{partner.rating.toFixed(1)}</Text>
                    </>
                  )}
                </View>
                <Text style={styles.partnerService}>
                  {partner.serviceCategoryIds
                    .map((id) => categories.find((category) => category.id === id)?.name)
                    .filter((name): name is string => Boolean(name))
                    .join(", ")}
                </Text>
                <View style={styles.partnerMeta}>
                  <Ionicons name="location-outline" size={14} color={COLORS.secondaryText} />
                  <Text style={styles.metaText}>{partner.area || "Area layanan belum dicantumkan"}</Text>
                  {typeof partner.completedJobs === "number" && (
                    <>
                      <Text style={styles.metaDot}>·</Text>
                      <Text style={styles.metaText}>{partner.completedJobs} pekerjaan</Text>
                    </>
                  )}
                </View>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>Belum ada penyedia untuk pencarian ini.</Text>
        )}
        {loadError && <Text style={styles.errorText}>Gagal memuat data Jasaku: {loadError}</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 20, paddingBottom: 36 },
  header: {
    paddingTop: 12,
    paddingBottom: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  eyebrow: { color: COLORS.primary, fontSize: 11, fontWeight: "800", letterSpacing: 1.2 },
  title: { marginTop: 6, color: COLORS.text, fontSize: 25, lineHeight: 31, fontWeight: "800" },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    height: 50,
    backgroundColor: COLORS.white,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 26,
  },
  searchInput: { flex: 1, color: COLORS.text, fontSize: 14, paddingVertical: 0 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
    marginTop: 4,
  },
  sectionTitle: { color: COLORS.text, fontSize: 17, fontWeight: "700" },
  sectionSubtitle: { color: COLORS.secondaryText, fontSize: 12, marginTop: 4 },
  linkText: { color: COLORS.primary, fontSize: 13, fontWeight: "700" },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", marginBottom: 25 },
  categoryItem: {
    width: "31%",
    alignItems: "center",
    paddingVertical: 12,
    marginRight: "2.3%",
    marginBottom: 10,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "transparent",
  },
  categoryItemSelected: { backgroundColor: "#EEF2FF", borderColor: "#C7D2FE" },
  categoryIcon: {
    width: 52,
    height: 52,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 7,
  },
  categoryName: { color: COLORS.text, fontSize: 11, fontWeight: "600", textAlign: "center" },
  popularList: { paddingBottom: 8, paddingRight: 4 },
  serviceCard: {
    width: 235,
    padding: 15,
    marginRight: 12,
    backgroundColor: COLORS.white,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  serviceIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  serviceName: { color: COLORS.text, fontSize: 15, fontWeight: "700" },
  serviceDescription: { color: COLORS.secondaryText, fontSize: 12, marginTop: 5 },
  serviceFooter: { marginTop: 14 },
  priceText: { color: COLORS.primary, fontSize: 12, fontWeight: "700" },
  orderText: { color: COLORS.secondaryText, fontSize: 11, marginTop: 4 },
  partnerCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    marginBottom: 10,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  partnerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  partnerInfo: { flex: 1 },
  partnerNameRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  partnerName: { color: COLORS.text, fontSize: 14, fontWeight: "700", marginRight: 2 },
  ratingText: { color: COLORS.text, fontSize: 12, fontWeight: "600" },
  partnerService: { color: COLORS.secondaryText, fontSize: 12, marginTop: 4 },
  partnerMeta: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 7 },
  metaText: { color: COLORS.secondaryText, fontSize: 11 },
  metaDot: { color: "#94A3B8" },
  emptyText: { color: COLORS.secondaryText, fontSize: 13, paddingVertical: 16 },
  loading: { paddingVertical: 16 },
  errorText: { color: "#B91C1C", fontSize: 13, paddingVertical: 12 },
});
