import { Colors } from "@/constants/theme";
import { RootState } from "@/redux/index";
import { addToCart } from "@/redux/slices/cartSlices";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";

export default function MenuDetailScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const params = useLocalSearchParams();
  const user = useSelector((state: RootState) => state.auth.user);
  const [quantity, setQuantity] = useState(1);

  // Parse item dari params
  const parsePrice = (price: any): number => {
    if (!price) return 0;
    const parsed = parseInt(String(price), 10);
    return isNaN(parsed) ? 0 : parsed;
  };

  const item = {
    id: String(params.id || `item-${Date.now()}`),
    name: String(params.name || "Menu"),
    price: parsePrice(params.price),
    image: params.image ? String(params.image) : undefined,
    location: String(params.location || "Toko"),
    rating: String(params.rating || "4.8"),
    distance: params.distance ? String(params.distance) : "",
    description: String(params.description || "Menu lezat dari restoran terpercaya"),
    originalPrice: parsePrice(params.originalPrice) || undefined,
    thumbBg: String(params.thumbBg || "#E0E7FF"),
  };

  const handleAddToCart = () => {
    if (!user) {
      Alert.alert("Login Diperlukan", "Silakan login terlebih dahulu untuk menambahkan item ke keranjang.", [
        {
          text: "Batal",
          onPress: () => {},
        },
        {
          text: "Login",
          onPress: () => router.push("/signin"),
        },
      ]);
      return;
    }

    // Tambah item ke keranjang dengan quantity
    for (let i = 0; i < quantity; i++) {
      dispatch(
        addToCart({
          id: item.id || `${item.name}-${Date.now()}`,
          name: item.name,
          price: item.price,
          image: item.image,
          quantity: 1,
          location: item.location,
          rating: item.rating,
        }),
      );
    }

    Alert.alert("Berhasil", `${quantity} x ${item.name} ditambahkan ke keranjang`, [
      {
        text: "Lanjut Belanja",
        onPress: () => router.back(),
      },
      {
        text: "Lihat Keranjang",
        onPress: () => {
          router.push("/cart");
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detail Menu</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Product Image */}
        <View style={[styles.imageContainer, { backgroundColor: item.thumbBg }]}>{item.image ? <Image style={styles.productImage} source={{ uri: item.image }} resizeMode="cover" /> : <Text style={styles.fallbackEmoji}>🍽️</Text>}</View>

        {/* Price Badge */}
        <View style={styles.priceContainer}>
          <View>
            {item.originalPrice && item.originalPrice > 0 && <Text style={styles.originalPrice}>Rp {item.originalPrice.toLocaleString("id-ID")}</Text>}
            <Text style={styles.priceLabel}>Harga</Text>
            <Text style={styles.price}>Rp {(item.price || 0).toLocaleString("id-ID")}</Text>
          </View>
          {item.originalPrice && item.originalPrice > 0 && item.price > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)}%</Text>
            </View>
          )}
        </View>

        {/* Product Name */}
        <View style={styles.productInfo}>
          <Text style={styles.productName}>{item.name}</Text>
          <Text style={styles.description}>{item.description}</Text>
        </View>

        {/* Restaurant Info */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Informasi Restoran</Text>

          {/* Rating & Location */}
          <View style={styles.infoRow}>
            <View style={styles.infoBadge}>
              <Text style={styles.infoBadgeIcon}>⭐</Text>
              <View>
                <Text style={styles.infoBadgeLabel}>Rating</Text>
                <Text style={styles.infoBadgeValue}>{item.rating}</Text>
              </View>
            </View>

            <View style={styles.infoBadge}>
              <Text style={styles.infoBadgeIcon}>📍</Text>
              <View>
                <Text style={styles.infoBadgeLabel}>Lokasi</Text>
                <Text style={styles.infoBadgeValue}>{item.location}</Text>
              </View>
            </View>
          </View>

          {item.distance && item.distance.length > 0 && (
            <View style={styles.infoRow}>
              <View style={styles.infoBadge}>
                <Text style={styles.infoBadgeIcon}>🚗</Text>
                <View>
                  <Text style={styles.infoBadgeLabel}>Jarak</Text>
                  <Text style={styles.infoBadgeValue}>{item.distance}</Text>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* Additional Info */}
        <View style={styles.additionalInfo}>
          <View style={styles.infoItem}>
            <Text style={styles.infoItemIcon}>✅</Text>
            <Text style={styles.infoItemText}>Bahan-bahan premium pilihan</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoItemIcon}>🔥</Text>
            <Text style={styles.infoItemText}>Disiapkan dengan cinta</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoItemIcon}>⚡</Text>
            <Text style={styles.infoItemText}>Pengiriman cepat</Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Section */}
      <View style={styles.bottomSection}>
        {/* Quantity Selector */}
        <View style={styles.quantityContainer}>
          <TouchableOpacity style={styles.quantityBtn} onPress={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity === 1}>
            <Text style={[styles.quantityBtnText, quantity === 1 && styles.quantityBtnDisabled]}>−</Text>
          </TouchableOpacity>
          <Text style={styles.quantityValue}>{quantity}</Text>
          <TouchableOpacity style={styles.quantityBtn} onPress={() => setQuantity(quantity + 1)}>
            <Text style={styles.quantityBtnText}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Buy Button */}
        <TouchableOpacity style={styles.buyButton} onPress={handleAddToCart} activeOpacity={0.8}>
          <Text style={styles.buyButtonText}>Beli Sekarang</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  backButton: {
    padding: 8,
  },
  backIcon: {
    fontSize: 24,
    color: Colors.dark.text,
    fontWeight: "600",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.dark.text,
  },
  headerSpacer: {
    width: 40,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  imageContainer: {
    width: "100%",
    height: 300,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  fallbackEmoji: {
    fontSize: 100,
  },
  priceContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  priceLabel: {
    fontSize: 12,
    color: Colors.dark.textMuted,
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  originalPrice: {
    fontSize: 14,
    color: Colors.dark.textMuted,
    textDecorationLine: "line-through",
    marginBottom: 4,
  },
  price: {
    fontSize: 32,
    fontWeight: "800",
    color: Colors.dark.tint,
  },
  discountBadge: {
    backgroundColor: Colors.dark.tint,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  discountText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#fff",
  },
  productInfo: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  productName: {
    fontSize: 26,
    fontWeight: "800",
    color: Colors.dark.text,
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    lineHeight: 20,
  },
  infoSection: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: Colors.dark.backgroundSecondary,
    marginHorizontal: 16,
    borderRadius: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.dark.text,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  infoBadge: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.background,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 10,
  },
  infoBadgeIcon: {
    fontSize: 20,
  },
  infoBadgeLabel: {
    fontSize: 12,
    color: Colors.dark.textMuted,
    marginBottom: 2,
  },
  infoBadgeValue: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.dark.text,
  },
  additionalInfo: {
    paddingHorizontal: 16,
    marginBottom: 20,
    gap: 12,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: 12,
  },
  infoItemIcon: {
    fontSize: 18,
  },
  infoItemText: {
    fontSize: 14,
    color: Colors.dark.text,
    fontWeight: "500",
  },
  bottomSection: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.dark.background,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.border,
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: 12,
    padding: 8,
    gap: 16,
  },
  quantityBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.dark.tint,
  },
  quantityBtnText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
  },
  quantityBtnDisabled: {
    opacity: 0.5,
  },
  quantityValue: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.dark.text,
  },
  buyButton: {
    flex: 1,
    backgroundColor: Colors.dark.tint,
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  buyButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
  },
});
