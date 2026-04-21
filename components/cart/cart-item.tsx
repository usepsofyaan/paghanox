import { CartItem as CartItemType } from "@/redux/slices/cartSlices";
import { MaterialIcons } from "@expo/vector-icons";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}

/**
 * Komponen untuk menampilkan satu item di cart
 * Fitur:
 * - Tampilkan info produk (gambar, nama, harga)
 * - Quantity controller (+ / -)
 * - Delete button
 */
export function CartItemCard({ item, onUpdateQuantity, onRemove }: CartItemProps) {
  return (
    <View style={styles.container}>
      {/* Product Image */}
      <View style={[styles.imageContainer, { backgroundColor: "#2D1B69" }]}>{item.image ? <Image source={{ uri: item.image }} style={styles.image} resizeMode="cover" /> : <Text style={styles.fallbackEmoji}>🍽️</Text>}</View>

      {/* Product Info */}
      <View style={styles.infoContainer}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.title} numberOfLines={2}>
              {item.name}
            </Text>
            <Text style={styles.location} numberOfLines={1}>
              {item.location}
            </Text>
          </View>
          <TouchableOpacity onPress={() => onRemove(item.id)} style={styles.deleteBtn} activeOpacity={0.7}>
            <MaterialIcons name="delete" size={20} color="#ff4d6d" />
          </TouchableOpacity>
        </View>

        {/* Price and Quantity Controls */}
        <View style={styles.footer}>
          <Text style={styles.price}>Rp {(item.price * item.quantity).toLocaleString("id-ID")}</Text>

          <View style={styles.quantityControl}>
            <TouchableOpacity onPress={() => onUpdateQuantity(item.id, item.quantity - 1)} style={[styles.quantityBtn, styles.minusBtn]} activeOpacity={0.7}>
              <MaterialIcons name="remove" size={16} color="#fff" />
            </TouchableOpacity>

            <Text style={styles.quantity}>{item.quantity}</Text>

            <TouchableOpacity onPress={() => onUpdateQuantity(item.id, item.quantity + 1)} style={[styles.quantityBtn, styles.plusBtn]} activeOpacity={0.7}>
              <MaterialIcons name="add" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: "#16161F",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#252535",
    marginBottom: 12,
    overflow: "hidden",
    padding: 12,
    gap: 12,
  },
  imageContainer: {
    width: 100,
    height: 100,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  fallbackEmoji: {
    fontSize: 40,
  },
  infoContainer: {
    flex: 1,
    justifyContent: "space-between",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
    gap: 8,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    color: "#F0F0FF",
    marginBottom: 2,
  },
  location: {
    fontSize: 11,
    color: "#6B6B7E",
  },
  deleteBtn: {
    padding: 4,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  price: {
    fontSize: 14,
    fontWeight: "700",
    color: "#6C5CE7",
  },
  quantityControl: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#1a1d2b",
    borderRadius: 6,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  quantityBtn: {
    width: 24,
    height: 24,
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  minusBtn: {
    backgroundColor: "#ff4d6d40",
  },
  plusBtn: {
    backgroundColor: "#6c63ff40",
  },
  quantity: {
    fontSize: 13,
    fontWeight: "600",
    color: "#F0F0FF",
    minWidth: 20,
    textAlign: "center",
  },
});
