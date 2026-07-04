import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { onValue, ref } from "firebase/database";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { db } from "../../../lib/firebase";

// Tipe data produk
type Product = {
  id: string;
  category: string;
  createdAt: number;
  image: string;
  name: string;
  price: number;
  sellerId: string;
  stock: number;
};

type ExploreHeaderProps = {
  onCategoryChange: (category: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
};

export default function ExploreHeader({ onCategoryChange, searchQuery, onSearchChange }: ExploreHeaderProps) {
  const router = useRouter();
  const [categories, setCategories] = useState<string[]>(["Semua"]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [activeCategory, setActiveCategory] = useState("Semua");

  useEffect(() => {
    const categoryRef = ref(db, "productCategory");
    const unsubscribe = onValue(categoryRef, (snapshot) => {
      if (snapshot.exists()) {
        setCategories(["Semua", ...Object.keys(snapshot.val())]);
      }
      setLoadingCategories(false);
    });
    return () => unsubscribe();
  }, []);

  // Saat chip ditekan, update state lokal + beritahu parent
  const handleCategoryPress = (cat: string) => {
    setActiveCategory(cat);
    onCategoryChange(cat);
  };

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View>
          <Text style={styles.greeting}>Selamat pagi 👋</Text>
          <Text style={styles.title}>Explore</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>A</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchWrapper}>
        <Ionicons name="search-outline" size={18} color="#6B6B7E" style={styles.searchIcon} />
        <TextInput
          placeholder="Cari makanan, minuman..."
          placeholderTextColor="#6B6B7E"
          value={searchQuery}
          onChangeText={onSearchChange}
          style={styles.input}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => onSearchChange("")} style={styles.clearBtn}>
            <Ionicons name="close-circle" size={18} color="#6B6B7E" />
          </TouchableOpacity>
        )}
        <View style={styles.filterBtn}>
          <Ionicons name="options-outline" size={14} color="#fff" />
        </View>
      </View>

      {/* Promo Banner */}
      <View style={styles.banner}>
        <View>
          <View style={styles.badgeWrapper}>
            <Text style={styles.badgeText}>PROMO HARI INI</Text>
          </View>
          <Text style={styles.bannerTitle}>Diskon 30%{"\n"}untuk pesanan pertama</Text>
          <Text style={styles.bannerSub}>Berlaku hingga 23:59 malam ini</Text>
        </View>
        <Text style={styles.bannerEmoji}>🍔</Text>
      </View>

      {/* Section Title */}
      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Populer di Sekitarmu</Text>
        <TouchableOpacity onPress={() => router.push("/explore/screens/explore-all")}>
          <Text style={styles.seeAll}>Lihat semua</Text>
        </TouchableOpacity>
      </View>

      {/* Category Chips — ganti onPress */}
      {loadingCategories ? (
        <ActivityIndicator size="small" color="#6C5CE7" style={{ marginVertical: 12 }} />
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              onPress={() => handleCategoryPress(cat)} // ← ganti ini
              style={[styles.chip, activeCategory === cat && styles.chipActive]}
            >
              <Text style={[styles.chipText, activeCategory === cat && styles.chipTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  greeting: {
    fontSize: 13,
    color: "#6B6B7E",
    marginBottom: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#F0F0FF",
    letterSpacing: -0.5,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#6C5CE7",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#16161F",
    borderRadius: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#252535",
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 13,
    fontSize: 14,
    color: "#F0F0FF",
  },
  clearBtn: {
    padding: 4,
  },
  filterBtn: {
    width: 28,
    height: 28,
    backgroundColor: "#6C5CE7",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  banner: {
    backgroundColor: "#2D1B69",
    borderRadius: 16,
    padding: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#3D2B8A",
    marginBottom: 20,
  },
  badgeWrapper: {
    backgroundColor: "#FF6B35",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#F0F0FF",
    lineHeight: 24,
  },
  bannerSub: {
    fontSize: 12,
    color: "#9B8EC4",
    marginTop: 6,
  },
  bannerEmoji: {
    fontSize: 48,
    opacity: 0.9,
  },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#F0F0FF",
  },
  seeAll: {
    fontSize: 13,
    color: "#6C5CE7",
    fontWeight: "600",
  },
  categoryRow: {
    gap: 8,
    paddingBottom: 12,
  },
  chip: {
    backgroundColor: "#16161F",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: "#252535",
  },
  chipActive: {
    backgroundColor: "#6C5CE7",
    borderColor: "#6C5CE7",
  },
  chipText: {
    color: "#8A8A9A",
    fontSize: 12,
    fontWeight: "500",
  },
  chipTextActive: {
    color: "#fff",
    fontWeight: "600",
  },
  productRow: {
    gap: 10,
    paddingVertical: 8,
  },
  productCard: {
    backgroundColor: "#16161F",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#252535",
    minWidth: 130,
  },
  productName: {
    color: "#F0F0FF",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 4,
    textTransform: "capitalize",
  },
  productPrice: {
    color: "#6C5CE7",
    fontSize: 12,
    fontWeight: "600",
  },
  emptyText: {
    color: "#6B6B7E",
    fontSize: 13,
    textAlign: "center",
    marginVertical: 16,
  },
});
