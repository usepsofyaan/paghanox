import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

/**
 * Tampilan ketika cart kosong
 * Menyediakan CTA untuk kembali explore produk
 */
export function CartEmptyState() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <MaterialIcons name="shopping-cart" size={64} color="#6c63ff" />
        </View>

        <Text style={styles.title}>Keranjang Kosong</Text>
        <Text style={styles.description}>Mulai belanja sekarang dan tambahkan produk favorit Anda ke keranjang</Text>

        <TouchableOpacity style={styles.button} onPress={() => router.push("/(tabs)/explore")} activeOpacity={0.8}>
          <MaterialIcons name="shopping-bag" size={18} color="#fff" />
          <Text style={styles.buttonText}>Jelajahi Produk</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  content: {
    alignItems: "center",
    gap: 16,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#6c63ff20",
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#F0F0FF",
    textAlign: "center",
  },
  description: {
    fontSize: 14,
    color: "#8b92a9",
    textAlign: "center",
    lineHeight: 20,
  },
  button: {
    marginTop: 20,
    flexDirection: "row",
    backgroundColor: "#6c63ff",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
});
