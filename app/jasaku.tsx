import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

type Category = {
  id: string;
  name: string;
  icon: IconName;
  color: string;
  backgroundColor: string;
};

type Service = {
  id: string;
  name: string;
  categoryId: string;
  description: string;
  priceFrom: number;
  icon: IconName;
  orders: number;
};

type Partner = {
  id: string;
  name: string;
  service: string;
  categoryId: string;
  distanceKm: number;
  rating: number;
  completedJobs: number;
  available: boolean;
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

const categories: Category[] = [
  { id: "bersih", name: "Bersih rumah", icon: "sparkles-outline", color: "#0891B2", backgroundColor: "#CFFAFE" },
  { id: "ac", name: "Servis AC", icon: "snow-outline", color: "#4F46E5", backgroundColor: "#E0E7FF" },
  { id: "tukang", name: "Tukang", icon: "hammer-outline", color: "#C2410C", backgroundColor: "#FFEDD5" },
  { id: "elektronik", name: "Elektronik", icon: "hardware-chip-outline", color: "#7C3AED", backgroundColor: "#EDE9FE" },
  { id: "laundry", name: "Laundry", icon: "shirt-outline", color: "#DB2777", backgroundColor: "#FCE7F3" },
  { id: "pijat", name: "Pijat", icon: "hand-left-outline", color: "#059669", backgroundColor: "#D1FAE5" },
];

const services: Service[] = [
  { id: "s1", name: "Bersih rumah", categoryId: "bersih", description: "Rumah lebih rapi dan bersih", priceFrom: 75000, icon: "sparkles-outline", orders: 320 },
  { id: "s2", name: "Cuci AC", categoryId: "ac", description: "Perawatan AC rumah", priceFrom: 85000, icon: "snow-outline", orders: 290 },
  { id: "s3", name: "Perbaikan keran", categoryId: "tukang", description: "Bantu perbaikan ringan di rumah", priceFrom: 50000, icon: "construct-outline", orders: 210 },
  { id: "s4", name: "Servis elektronik", categoryId: "elektronik", description: "Pemeriksaan perangkat elektronik", priceFrom: 60000, icon: "hardware-chip-outline", orders: 180 },
  { id: "s5", name: "Laundry kiloan", categoryId: "laundry", description: "Cuci dan setrika pakaian", priceFrom: 10000, icon: "shirt-outline", orders: 160 },
  { id: "s6", name: "Pijat relaksasi", categoryId: "pijat", description: "Layanan pijat di rumah", priceFrom: 100000, icon: "hand-left-outline", orders: 120 },
];

const partners: Partner[] = [
  { id: "p1", name: "Budi Santoso", service: "Spesialis AC", categoryId: "ac", distanceKm: 1.2, rating: 4.9, completedJobs: 128, available: true },
  { id: "p2", name: "Siti Rahma", service: "Jasa bersih rumah", categoryId: "bersih", distanceKm: 1.8, rating: 4.8, completedJobs: 96, available: true },
  { id: "p3", name: "Andi Saputra", service: "Tukang perbaikan", categoryId: "tukang", distanceKm: 2.4, rating: 4.7, completedJobs: 74, available: false },
  { id: "p4", name: "Dewi Lestari", service: "Laundry antar jemput", categoryId: "laundry", distanceKm: 2.7, rating: 4.9, completedJobs: 112, available: true },
];

function formatRupiah(value: number) {
  return `Rp${value.toLocaleString("id-ID")}`;
}

export default function JasakuScreen() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredServices = useMemo(() => {
    return services
      .filter((service) => !selectedCategory || service.categoryId === selectedCategory)
      .filter((service) => {
        if (!normalizedQuery) return true;
        return service.name.toLowerCase().includes(normalizedQuery) || service.description.toLowerCase().includes(normalizedQuery);
      })
      .sort((a, b) => b.orders - a.orders);
  }, [normalizedQuery, selectedCategory]);

  const nearbyPartners = useMemo(() => {
    return partners
      .filter((partner) => !selectedCategory || partner.categoryId === selectedCategory)
      .filter((partner) => {
        if (!normalizedQuery) return true;
        return partner.name.toLowerCase().includes(normalizedQuery) || partner.service.toLowerCase().includes(normalizedQuery);
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [normalizedQuery, selectedCategory]);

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

        <View style={styles.categoryGrid}>
          {categories.map((category) => {
            const isSelected = selectedCategory === category.id;
            return (
              <TouchableOpacity
                key={category.id}
                style={[styles.categoryItem, isSelected && styles.categoryItemSelected]}
                onPress={() => setSelectedCategory(isSelected ? null : category.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
              >
                <View style={[styles.categoryIcon, { backgroundColor: category.backgroundColor }]}>
                  <Ionicons name={category.icon} size={23} color={category.color} />
                </View>
                <Text style={styles.categoryName}>{category.name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Paling sering dipesan</Text>
            <Text style={styles.sectionSubtitle}>Pilihan populer di sekitar kamu</Text>
          </View>
          <Ionicons name="trending-up-outline" size={20} color={COLORS.primary} />
        </View>

        {filteredServices.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.popularList}>
            {filteredServices.map((service) => (
              <TouchableOpacity key={service.id} style={styles.serviceCard} accessibilityRole="button">
                <View style={styles.serviceIcon}>
                  <Ionicons name={service.icon} size={24} color={COLORS.primary} />
                </View>
                <Text style={styles.serviceName}>{service.name}</Text>
                <Text style={styles.serviceDescription} numberOfLines={1}>
                  {service.description}
                </Text>
                <View style={styles.serviceFooter}>
                  <Text style={styles.priceText}>Mulai {formatRupiah(service.priceFrom)}</Text>
                  <Text style={styles.orderText}>{service.orders}+ pesanan</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : (
          <Text style={styles.emptyText}>Layanan belum ditemukan.</Text>
        )}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Mitra teknisi terdekat</Text>
            <Text style={styles.sectionSubtitle}>{selectedCategoryName ? `Mitra ${selectedCategoryName.toLowerCase()} di dekatmu` : "Mitra yang siap membantu"}</Text>
          </View>
          <TouchableOpacity accessibilityRole="button">
            <Text style={styles.linkText}>Lihat semua</Text>
          </TouchableOpacity>
        </View>

        {nearbyPartners.length > 0 ? (
          nearbyPartners.map((partner) => (
            <TouchableOpacity key={partner.id} style={styles.partnerCard} accessibilityRole="button">
              <View style={styles.partnerAvatar}>
                <Ionicons name="person-outline" size={25} color={COLORS.primary} />
              </View>
              <View style={styles.partnerInfo}>
                <View style={styles.partnerNameRow}>
                  <Text style={styles.partnerName}>{partner.name}</Text>
                  <Ionicons name="star" size={14} color="#F59E0B" />
                  <Text style={styles.ratingText}>{partner.rating.toFixed(1)}</Text>
                </View>
                <Text style={styles.partnerService}>{partner.service}</Text>
                <View style={styles.partnerMeta}>
                  <Ionicons name="location-outline" size={14} color={COLORS.secondaryText} />
                  <Text style={styles.metaText}>{partner.distanceKm} km</Text>
                  <Text style={styles.metaDot}>·</Text>
                  <Text style={styles.metaText}>{partner.completedJobs} pekerjaan</Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.chatButton}
                onPress={() => {
                  // Tambahkan navigasi ke halaman chat di sini
                }}
                accessibilityRole="button"
                accessibilityLabel={`Chat dengan ${partner.name}`}
              >
                <Ionicons name="chatbubble-outline" size={16} color={COLORS.white} />
                <Text style={styles.chatButtonText}>Chat</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))
        ) : (
          <Text style={styles.emptyText}>Belum ada mitra untuk pencarian ini.</Text>
        )}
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
  chatButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginLeft: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
  },
  chatButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "700",
  },
});
