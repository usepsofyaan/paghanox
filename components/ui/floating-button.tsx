import { RootState } from "@/redux/index";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Platform, StyleSheet, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

interface FloatingButtonProps {
  icon?: string;
  onPress?: () => void;
  color?: string;
  backgroundColor?: string;
}

/**
 * Floating Action Button (FAB) yang dapat digunakan di berbagai halaman
 * Fitur:
 * - Badge untuk menampilkan jumlah items di cart
 * - Customizable icon dan warna
 * - Responsive positioning
 */
export function FloatingButton({ icon = "shopping-cart", onPress, color = "#fff", backgroundColor = "#6366F1" }: FloatingButtonProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push("/cart");
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={handlePress}
      style={[
        styles.fab,
        {
          bottom: Platform.OS === "ios" ? insets.bottom + 80 : 20,
          right: 20,
        },
      ]}
    >
      <View
        style={[
          styles.fabContainer,
          {
            backgroundColor,
          },
        ]}
      >
        <MaterialIcons name={icon as any} size={24} color={color} />

        {/* Badge untuk jumlah items */}
        {totalItems > 0 && (
          <View style={styles.badge}>
            <View style={styles.badgeContent}>
              <MaterialIcons name="check" size={8} color="#fff" style={{ marginRight: 2 }} />
            </View>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    zIndex: 999,
  },
  fabContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  badge: {
    position: "absolute",
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#ff4d6d",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#0f1117",
  },
  badgeContent: {
    flexDirection: "row",
    alignItems: "center",
  },
});
