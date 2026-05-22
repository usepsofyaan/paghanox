import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";

// Types
import { Product, StatItem } from "../../types/jasa.types";

// Constants
import { STATS } from "../../constants/jasa.constants";

// Redux
import { AppDispatch, RootState } from "../../redux";
import { setError as setCategoriesError, setCategoriesForGroup, setLoading as setCategoriesLoading } from "../../redux/slices/categoriesSlice";
import { setAllowedCategories, setLoading, setProducts, setError as setProductsError } from "../../redux/slices/productSlice";

// Firebase
import { onCategoriesListener } from "../../lib/categories.service";
import { onProductsListenerMultiCategory } from "../../lib/products.service";

// Components
import { BannerPromo } from "../../components/jasaku/BannerPromo";
import { EmptyState } from "../../components/jasaku/EmptyState";
import { HeaderSection } from "../../components/jasaku/HeaderSection";
import { KategoriPills } from "../../components/jasaku/KategoriPills";

// ─── Screen Configuration ────────────────────────────────────────────────────────

/**
 * Konfigurasi untuk Jasa Screen
 * Categories akan di-fetch dynamically dari Firebase: categories/jasa
 * Kalau ada kategori baru di Firebase, otomatis muncul di UI!
 */
const JASAKU_SCREEN_CONFIG = {
  title: "Pilih Produk Jasa",
  categoryGroup: "jasa", // Fetch dari Firebase categories/jasa
};

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function JasaScreen(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();

  const [searchQuery, setSearchQuery] = useState<string>("");

  // Redux state
  const { items: products, loading: productsLoading, error: productsError, allowedCategories } = useSelector((state: RootState) => state.products);
  const { byGroup: categoriesByGroup, loading: categoriesLoading, error: categoriesError } = useSelector((state: RootState) => state.categories);

  const jasaCategories = categoriesByGroup[JASAKU_SCREEN_CONFIG.categoryGroup] || [];

  // Setup listener untuk fetch categories dari Firebase
  useEffect(() => {
    dispatch(setCategoriesLoading(true));

    const unsubscribe = onCategoriesListener(
      JASAKU_SCREEN_CONFIG.categoryGroup,
      (categories) => {
        dispatch(
          setCategoriesForGroup({
            group: JASAKU_SCREEN_CONFIG.categoryGroup,
            categories,
          }),
        );
        // Update allowed categories untuk products
        dispatch(setAllowedCategories(categories));
      },
      (err) => {
        console.error("Categories listener error:", err);
        dispatch(setCategoriesError(err.message));
      },
    );

    // Cleanup listener
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [dispatch]);

  // Setup Firebase listener untuk products (triggered ketika allowed categories berubah)
  useEffect(() => {
    if (allowedCategories.length === 0) return;

    dispatch(setLoading(true));

    const unsubscribe = onProductsListenerMultiCategory(
      allowedCategories,
      (data) => {
        dispatch(setProducts(data));
      },
      (err) => {
        console.error("Products listener error:", err);
        dispatch(setProductsError(err.message));
      },
    );

    // Cleanup listener on unmount or when allowed categories change
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [allowedCategories, dispatch]);

  // Filter dengan useMemo agar tidak re-compute tiap render
  const filteredProducts = useMemo<Product[]>(
    () =>
      products.filter((p) => {
        const query = searchQuery.toLowerCase();
        const matchSearch = p.name.toLowerCase().includes(query);
        return matchSearch;
      }),
    [products, searchQuery],
  );

  // Convert Product to compatible format for JasaCard
  const handlePilihJasa = useCallback((product: Product): void => {
    console.log("Pesan produk:", product.name);
    // Implementasi detail product screen bisa ditambahkan di sini
  }, []);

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
          <Text style={styles.sectionTitle}>{JASAKU_SCREEN_CONFIG.title}</Text>
          <Text style={styles.sectionCount}>{productsLoading ? "..." : `${filteredProducts.length} tersedia`}</Text>
        </View>

        {/* Kategori Filter */}
        <KategoriPills />

        {/* Loading Indicator */}
        {(categoriesLoading || productsLoading) && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4361EE" />
            <Text style={styles.loadingText}>Memuat produk...</Text>
          </View>
        )}

        {/* Error State */}
        {(categoriesError || productsError) && !(categoriesLoading || productsLoading) && (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={48} color="#E84855" />
            <Text style={styles.errorText}>Gagal memuat produk</Text>
            <Text style={styles.errorSubtext}>{categoriesError || productsError}</Text>
          </View>
        )}

        {/* Products List or Empty */}
        {!productsLoading && !productsError && filteredProducts.length === 0 ? (
          <EmptyState />
        ) : (
          !productsLoading &&
          !productsError && (
            <View style={styles.jasaList}>
              {filteredProducts.map((item: Product) => (
                <ProductCard key={item.id} product={item} onPress={handlePilihJasa} />
              ))}
            </View>
          )
        )}
      </ScrollView>
    </View>
  );
}

// ─── Product Card Component (adapter untuk menggunakan JasaCard) ─────────────────

interface ProductCardProps {
  product: Product;
  onPress: (product: Product) => void;
}

function ProductCard({ product, onPress }: ProductCardProps): React.JSX.Element {
  const handlePress = (): void => onPress(product);

  return (
    <View style={productStyles.card}>
      <View style={productStyles.imageContainer}>
        <Text style={productStyles.imagePlaceholder}>{product.name.charAt(0).toUpperCase()}</Text>
      </View>

      <View style={productStyles.content}>
        <View style={productStyles.topRow}>
          <Text style={productStyles.name} numberOfLines={1}>
            {product.name}
          </Text>
          {product.stock > 0 ? (
            <View style={productStyles.stockBadge}>
              <Text style={productStyles.stockText}>Tersedia</Text>
            </View>
          ) : (
            <View style={[productStyles.stockBadge, { backgroundColor: "#FFF0F0" }]}>
              <Text style={[productStyles.stockText, { color: "#E84855" }]}>Habis</Text>
            </View>
          )}
        </View>

        <Text style={productStyles.category}>{product.category}</Text>

        <View style={productStyles.bottom}>
          <View>
            <Text style={productStyles.priceLabel}>Harga</Text>
            <Text style={productStyles.price}>Rp{product.price.toLocaleString("id-ID")}</Text>
          </View>
          <Text style={productStyles.stock}>Stok: {product.stock}</Text>
        </View>
      </View>
    </View>
  );
}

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

  // Loading
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: "#7B7C8A",
    fontWeight: "500",
  },

  // Error
  errorContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
    paddingHorizontal: 20,
    gap: 12,
  },
  errorText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#E84855",
  },
  errorSubtext: {
    fontSize: 12,
    color: "#9496A1",
    textAlign: "center",
  },

  // Jasa List
  jasaList: {
    paddingHorizontal: 20,
    gap: 14,
  },
});

const productStyles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    gap: 12,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  imageContainer: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: "#4361EE",
    alignItems: "center",
    justifyContent: "center",
  },
  imagePlaceholder: {
    fontSize: 32,
    fontWeight: "800",
    color: "#fff",
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  name: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1A1A2E",
    flex: 1,
  },
  stockBadge: {
    backgroundColor: "#F0FFF0",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  stockText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#2EC4B6",
  },
  category: {
    fontSize: 11,
    color: "#9496A1",
    marginBottom: 4,
  },
  bottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  priceLabel: {
    fontSize: 10,
    color: "#9496A1",
    marginBottom: 2,
  },
  price: {
    fontSize: 13,
    fontWeight: "700",
    color: "#4361EE",
  },
  stock: {
    fontSize: 11,
    color: "#9496A1",
  },
});
