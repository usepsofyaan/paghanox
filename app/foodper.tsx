import { Ionicons } from "@expo/vector-icons";
import React, { useRef, useState } from "react";
import { Animated, FlatList, Platform, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// ─── Colors ───────────────────────────────────────────────────────────────────

const Colors = {
  primary: "#6366F1",
  primaryDark: "#4F46E5",
  primaryLight: "#E0E7FF",
  primaryMuted: "#EEF2FF",
  white: "#FFFFFF",
  background: "#F8FAFC",
  text: "#1E293B",
  textSecondary: "#64748B",
  textMuted: "#94A3B8",
  border: "#E2E8F0",
  success: "#10B981",
  warning: "#EAB308",
  danger: "#EF4444",
};

// ─── Types ────────────────────────────────────────────────────────────────────

type Restaurant = {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  deliveryTime: string;
  deliveryFee: string;
  image: string;
  isPromo: boolean;
};

type PopularFood = {
  id: string;
  name: string;
  restaurant: string;
  price: string;
  originalPrice: string;
  rating: number;
  sold: string;
};

// ─── Data (Hardcoded) ─────────────────────────────────────────────────────────

const restaurants: Restaurant[] = [
  {
    id: "1",
    name: "Warung Nusantara",
    cuisine: "Masakan Indonesia",
    rating: 4.8,
    deliveryTime: "20-30 menit",
    deliveryFee: "Rp 5.000",
    image: "restaurant1",
    isPromo: true,
  },
  {
    id: "2",
    name: "Sushi House",
    cuisine: "Makanan Jepang",
    rating: 4.9,
    deliveryTime: "25-35 menit",
    deliveryFee: "Rp 8.000",
    image: "restaurant2",
    isPromo: false,
  },
  {
    id: "3",
    name: "Pizza Kingdom",
    cuisine: "Fast Food",
    rating: 4.7,
    deliveryTime: "15-25 menit",
    deliveryFee: "Rp 3.000",
    image: "restaurant3",
    isPromo: true,
  },
  {
    id: "4",
    name: "Ayam Geprek Mas Rully",
    cuisine: "Ayam & Rice",
    rating: 4.6,
    deliveryTime: "10-20 menit",
    deliveryFee: "Rp 2.000",
    image: "restaurant4",
    isPromo: false,
  },
];

const popularFoods: PopularFood[] = [
  {
    id: "1",
    name: "Nasi Goreng Spesial",
    restaurant: "Warung Nusantara",
    price: "Rp 25.000",
    originalPrice: "Rp 35.000",
    rating: 4.9,
    sold: "1.2k",
  },
  {
    id: "2",
    name: "Salmon Sashimi",
    restaurant: "Sushi House",
    price: "Rp 85.000",
    originalPrice: "Rp 100.000",
    rating: 4.8,
    sold: "850",
  },
  {
    id: "3",
    name: "Cheese Pizza Large",
    restaurant: "Pizza Kingdom",
    price: "Rp 75.000",
    originalPrice: "Rp 90.000",
    rating: 4.7,
    sold: "2.1k",
  },
  {
    id: "4",
    name: "Ayam Geprek Original",
    restaurant: "Ayam Geprek Mas Rully",
    price: "Rp 18.000",
    originalPrice: "Rp 22.000",
    rating: 4.8,
    sold: "3.5k",
  },
];

// ─── Components ────────────────────────────────────────────────────────────────

const RestaurantCard = ({ item, onPress }: { item: Restaurant; onPress: () => void }) => (
  <TouchableOpacity style={styles.restaurantCard} onPress={onPress} activeOpacity={0.85}>
    <View style={styles.restaurantImagePlaceholder}>
      <Ionicons name="storefront-outline" size={32} color={Colors.primary} />
      {item.isPromo && (
        <View style={styles.promoBadge}>
          <Text style={styles.promoBadgeText}>Promo</Text>
        </View>
      )}
    </View>
    <View style={styles.restaurantInfo}>
      <Text style={styles.restaurantName}>{item.name}</Text>
      <Text style={styles.restaurantCuisine}>{item.cuisine}</Text>
      <View style={styles.restaurantMeta}>
        <View style={styles.ratingContainer}>
          <Ionicons name="star" size={14} color={Colors.warning} />
          <Text style={styles.ratingText}>{item.rating}</Text>
        </View>
        <Text style={styles.metaDot}>•</Text>
        <Text style={styles.metaText}>{item.deliveryTime}</Text>
        <Text style={styles.metaDot}>•</Text>
        <Text style={styles.metaText}>{item.deliveryFee}</Text>
      </View>
    </View>
  </TouchableOpacity>
);

const FoodCard = ({ item, onPress }: { item: PopularFood; onPress: () => void }) => (
  <TouchableOpacity style={styles.foodCard} onPress={onPress} activeOpacity={0.85}>
    <View style={styles.foodImagePlaceholder}>
      <Ionicons name="fast-food-outline" size={28} color={Colors.primary} />
    </View>
    <View style={styles.foodInfo}>
      <Text style={styles.foodName} numberOfLines={2}>
        {item.name}
      </Text>
      <Text style={styles.foodRestaurant}>{item.restaurant}</Text>
      <View style={styles.foodPriceRow}>
        <Text style={styles.foodPrice}>{item.price}</Text>
        <Text style={styles.foodOriginalPrice}>{item.originalPrice}</Text>
      </View>
      <View style={styles.foodMetaRow}>
        <View style={styles.foodRating}>
          <Ionicons name="star" size={12} color={Colors.warning} />
          <Text style={styles.foodRatingText}>{item.rating}</Text>
        </View>
        <Text style={styles.foodSold}>{item.sold} terjual</Text>
      </View>
    </View>
    <TouchableOpacity style={styles.addButton}>
      <Ionicons name="add" size={20} color={Colors.white} />
    </TouchableOpacity>
  </TouchableOpacity>
);

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function FoodperScreen() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const [searchQuery, setSearchQuery] = useState("");

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleRestaurantPress = (id: string) => {
    // Navigate to restaurant detail
    console.log("Pressed restaurant:", id);
  };

  const handleFoodPress = (id: string) => {
    // Navigate to food detail
    console.log("Pressed food:", id);
  };

  // Search logic
  const filteredFoods = searchQuery
    ? popularFoods.filter(
        (food) =>
          food.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          food.restaurant.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const filteredRestaurants = searchQuery
    ? restaurants.filter(
        (restaurant) =>
          restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          restaurant.cuisine.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const isSearching = searchQuery.length > 0;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />

      <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <View style={styles.headerTop}>
          <View style={styles.logoContainer}>
            <View style={styles.logo}>
              <Ionicons name="fast-food" size={24} color={Colors.white} />
            </View>
            <View>
              <Text style={styles.logoTitle}>Foodper</Text>
              <Text style={styles.logoSubtitle}>Pesan Makanan</Text>
            </View>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.iconButton}>
              <Ionicons name="heart-outline" size={24} color={Colors.text} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton}>
              <Ionicons name="cart-outline" size={24} color={Colors.text} />
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>2</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.searchBarContainer}>
          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={20} color={Colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Cari makanan atau restoran..."
              placeholderTextColor={Colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <Ionicons name="close-circle" size={20} color={Colors.textMuted} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Animated.View>

      {isSearching ? (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.searchResultsContainer}>
            <Text style={styles.searchResultsTitle}>
              Hasil pencarian "{searchQuery}"
            </Text>

            {filteredFoods.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.searchResultsSectionTitle}>Makanan</Text>
                {filteredFoods.map((item) => (
                  <FoodCard key={item.id} item={item} onPress={() => handleFoodPress(item.id)} />
                ))}
              </View>
            )}

            {filteredRestaurants.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.searchResultsSectionTitle}>Restoran</Text>
                {filteredRestaurants.map((item) => (
                  <RestaurantCard key={item.id} item={item} onPress={() => handleRestaurantPress(item.id)} />
                ))}
              </View>
            )}

            {filteredFoods.length === 0 && filteredRestaurants.length === 0 && (
              <View style={styles.emptySearch}>
                <Ionicons name="search-outline" size={60} color={Colors.textMuted} />
                <Text style={styles.emptySearchText}>Tidak ada hasil untuk "{searchQuery}"</Text>
                <Text style={styles.emptySearchSubtext}>Coba kata kunci lain</Text>
              </View>
            )}
          </View>
        </ScrollView>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Promo Banner */}
        <View style={styles.section}>
          <View style={styles.promoBanner}>
            <View style={styles.promoContent}>
              <Text style={styles.promoTitle}>Diskon 20%</Text>
              <Text style={styles.promoSubtitle}>untuk pembelian pertama</Text>
              <TouchableOpacity style={styles.promoButton}>
                <Text style={styles.promoButtonText}>Pesan Sekarang</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.promoIcon}>
              <Ionicons name="restaurant" size={60} color={Colors.white} />
            </View>
          </View>
        </View>

        {/* Restaurants Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Rekomendasi Restoran</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>Lihat Semua</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={restaurants}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.restaurantsList}
            renderItem={({ item }) => <RestaurantCard item={item} onPress={() => handleRestaurantPress(item.id)} />}
          />
        </View>

        {/* Popular Foods Section */}
          <View style={[styles.section, styles.lastSection]}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Makanan Populer</Text>
              <TouchableOpacity>
                <Text style={styles.seeAll}>Lihat Semua</Text>
              </TouchableOpacity>
            </View>
            {popularFoods.map((item) => (
              <FoodCard key={item.id} item={item} onPress={() => handleFoodPress(item.id)} />
            ))}
          </View>
        </ScrollView>
      )}

      {/* Floating Cart Button */}
      <View style={styles.floatingCartContainer}>
        <TouchableOpacity style={styles.floatingCart} activeOpacity={0.9}>
          <Ionicons name="cart" size={24} color={Colors.white} />
          <View style={styles.cartItemCount}>
            <Text style={styles.cartItemCountText}>2 items</Text>
          </View>
          <Text style={styles.cartTotal}>Rp 43.000</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // Header
  header: {
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    ...Platform.select({
      ios: {
        shadowColor: Colors.text,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  logoTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
  },
  logoSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Colors.primaryMuted,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  cartBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.danger,
    alignItems: "center",
    justifyContent: "center",
  },
  cartBadgeText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: "700",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  searchPlaceholder: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: Colors.textMuted,
  },
  searchBarContainer: {
    paddingHorizontal: 0,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: Colors.text,
    padding: 0,
  },

  // Search Results
  searchResultsContainer: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  searchResultsTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 16,
  },
  searchResultsSectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 12,
  },
  emptySearch: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptySearchText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
    marginTop: 16,
  },
  emptySearchSubtext: {
    fontSize: 14,
    color: Colors.textMuted,
    marginTop: 4,
  },

  // Scroll Content
  scrollContent: {
    paddingBottom: 100,
  },

  // Section
  section: {
    marginTop: 20,
  },
  lastSection: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
  },
  seeAll: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: "600",
  },

  // Categories
  categoriesList: {
    paddingHorizontal: 16,
  },
  categoryItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    marginRight: 10,
    borderWidth: 1,
    borderColor: Colors.primaryLight,
  },
  categoryItemActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: "600",
    color: Colors.primary,
  },
  categoryTextActive: {
    color: Colors.white,
  },

  // Promo Banner
  promoBanner: {
    marginHorizontal: 16,
    backgroundColor: Colors.primary,
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
  promoContent: {
    flex: 1,
  },
  promoTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.white,
    marginBottom: 4,
  },
  promoSubtitle: {
    fontSize: 14,
    color: Colors.primaryLight,
    marginBottom: 12,
  },
  promoButton: {
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    alignSelf: "flex-start",
  },
  promoButtonText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: "700",
  },
  promoIcon: {
    opacity: 0.3,
  },

  // Restaurants
  restaurantsList: {
    paddingHorizontal: 16,
  },
  restaurantCard: {
    width: 200,
    backgroundColor: Colors.white,
    borderRadius: 16,
    marginRight: 14,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: Colors.text,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  restaurantImagePlaceholder: {
    height: 100,
    backgroundColor: Colors.primaryMuted,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  promoBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: Colors.danger,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  promoBadgeText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: "700",
  },
  restaurantInfo: {
    padding: 14,
  },
  restaurantName: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 2,
  },
  restaurantCuisine: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  restaurantMeta: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.text,
    marginLeft: 4,
  },
  metaDot: {
    fontSize: 12,
    color: Colors.textMuted,
    marginHorizontal: 6,
  },
  metaText: {
    fontSize: 11,
    color: Colors.textSecondary,
  },

  // Food Cards
  foodCard: {
    flexDirection: "row",
    backgroundColor: Colors.white,
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 14,
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: Colors.text,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  foodImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: Colors.primaryMuted,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  foodInfo: {
    flex: 1,
  },
  foodName: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 4,
  },
  foodRestaurant: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  foodPriceRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  foodPrice: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.primary,
    marginRight: 8,
  },
  foodOriginalPrice: {
    fontSize: 12,
    color: Colors.textMuted,
    textDecorationLine: "line-through",
  },
  foodMetaRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  foodRating: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 12,
  },
  foodRatingText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.text,
    marginLeft: 4,
  },
  foodSold: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  // Floating Cart
  floatingCartContainer: {
    position: "absolute",
    bottom: Platform.OS === "ios" ? 90 : 70,
    left: 16,
    right: 16,
  },
  floatingCart: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    ...Platform.select({
      ios: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  cartItemCount: {
    marginLeft: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: Colors.primaryDark,
    borderRadius: 8,
  },
  cartItemCountText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: "600",
  },
  cartTotal: {
    flex: 1,
    textAlign: "right",
    color: Colors.white,
    fontSize: 16,
    fontWeight: "700",
  },
});
