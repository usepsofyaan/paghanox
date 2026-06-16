import { RootState } from "@/redux/index";
import { addToCart } from "@/redux/slices/cartSlices";
import { useRouter } from "expo-router";
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";

export default function ExploreCard({ item }: any) {
  const dispatch = useDispatch();
  const router = useRouter();
  const user = useSelector((state: RootState) => state.auth.user);

  const handleAddToCart = () => {
    // Cek apakah user sudah login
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

    // Tambah item ke keranjang
    dispatch(
      addToCart({
        id: item.id || `${item.name}-${Date.now()}`,
        name: item.name,
        price: item.price ?? 0,
        image: item.image,
        quantity: 1,
        location: item.location,
        rating: item.rating ?? "4.8",
      }),
    );

    // Tampilkan notifikasi berhasil
    Alert.alert("Berhasil", `${item.name} ditambahkan ke keranjang`);
  };

  const handleCardPress = () => {
    // Navigate ke menu detail screen dengan params
    router.push({
      pathname: "/explore/screens/menu-detail",
      params: {
        id: item.id || `${item.name}-${Date.now()}`,
        name: item.name,
        price: item.price ?? 0,
        image: item.image,
        location: item.location,
        rating: item.rating ?? "4.8",
        distance: item.distance || "",
        description: item.description || "Menu lezat dari restoran terpercaya",
        originalPrice: item.originalPrice || 0,
        thumbBg: item.thumbBg || "#2D1B69",
      },
    });
  };

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.75} onPress={handleCardPress}>
      {/* Thumbnail */}
      <View style={[styles.thumbnail, { backgroundColor: item.thumbBg ?? "#2D1B69" }]}>{item.image ? <Image style={styles.emoji} source={{ uri: item.image }} resizeMode="cover" /> : <Text style={styles.fallbackEmoji}>🍽️</Text>}</View>

      {/* Info */}
      <View style={styles.info}>
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.location} numberOfLines={1}>
              {item.location}
              {item.distance && item.distance.length > 0 ? ` · ${item.distance}` : ""}
            </Text>
          </View>
          <View style={styles.ratingBadge}>
            <Text style={styles.ratingStar}>★</Text>
            <Text style={styles.ratingText}>{item.rating ?? "4.8"}</Text>
          </View>
        </View>

        <View style={styles.bottomRow}>
          <View>
            {item.originalPrice && item.originalPrice > 0 && <Text style={styles.originalPrice}>Rp {item.originalPrice.toLocaleString("id-ID")}</Text>}
            <Text style={styles.price}>Rp {(item.price ?? 0).toLocaleString("id-ID")}</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} activeOpacity={0.8} onPress={handleAddToCart}>
            <Text style={styles.addBtnText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#16161F",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#252535",
    flexDirection: "row",
    overflow: "hidden",
    marginBottom: 12,
  },
  thumbnail: {
    width: 80,
    height: 80,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: {
    width: "100%",
    height: "100%",
  },
  fallbackEmoji: {
    fontSize: 32,
  },
  info: {
    flex: 1,
    padding: 12,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: "700",
    color: "#F0F0FF",
  },
  location: {
    fontSize: 12,
    color: "#6B6B7E",
    marginTop: 3,
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1A2E1A",
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
    gap: 3,
  },
  ratingStar: {
    fontSize: 11,
    color: "#4ADE80",
  },
  ratingText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#4ADE80",
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  originalPrice: {
    fontSize: 11,
    color: "#6B6B7E",
    textDecorationLine: "line-through",
  },
  price: {
    fontSize: 14,
    fontWeight: "700",
    color: "#6C5CE7",
  },
  addBtn: {
    width: 28,
    height: 28,
    backgroundColor: "#6C5CE7",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  addBtnText: {
    color: "#fff",
    fontSize: 20,
    lineHeight: 24,
    fontWeight: "400",
  },
});
