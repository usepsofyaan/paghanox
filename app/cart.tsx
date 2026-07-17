import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, FlatList, StatusBar, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CartEmptyState } from "@/components/cart/cart-empty-state";
import { CartItemCard } from "@/components/cart/cart-item";
import { CartSummary } from "@/components/cart/cart-summary";
import { ThemedText } from "@/components/themed-text";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useCart } from "@/hooks/useCart";

/**
 * Cart Screen - Menampilkan semua items di cart dengan CRUD operations
 * Features:
 * - Lihat semua items di cart
 * - Update quantity (increase/decrease)
 * - Hapus items
 * - Summary dengan total harga
 * - Checkout action
 */
export default function CartScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "light"];
  const isDark = colorScheme === "dark";

  const { items, totalPrice, totalItems, removeItem, updateItemQuantity, clear } = useCart();

  const [isCheckingOut, setIsCheckingOut] = useState(false);

  // Handle Remove Item dengan konfirmasi
  const handleRemoveItem = (itemId: string) => {
    const item = items.find((i) => i.id === itemId);
    Alert.alert("Hapus Item", `Yakin ingin menghapus ${item?.name} dari keranjang?`, [
      {
        text: "Batal",
        onPress: () => {},
        style: "cancel",
      },
      {
        text: "Hapus",
        onPress: () => removeItem(itemId),
        style: "destructive",
      },
    ]);
  };

  // Handle Checkout
  const handleCheckout = async () => {
    if (totalItems === 0) {
      Alert.alert("Keranjang Kosong", "Tambahkan item sebelum checkout");
      return;
    }

    setIsCheckingOut(true);

    try {
      // TODO: Integrate dengan payment gateway atau backend API
      // Contoh: await processPayment({ items, totalPrice })

      // Simulasi delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      Alert.alert("Berhasil", "Pesanan Anda sedang diproses. Terima kasih!", [
        {
          text: "OK",
          onPress: () => {
            clear();
            router.replace("./(tabs)/index");
          },
        },
      ]);
    } catch (error) {
      Alert.alert("Error", "Terjadi kesalahan saat proses checkout");
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handleContinueShopping = () => {
    router.push("/(tabs)/explore");
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? "#0f1117" : "#ffffff" }]} edges={["top"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#F0FAF4" />

      {/* Header */}
      <View style={styles.header}>
        <ThemedText type="title">Keranjang</ThemedText>
        {totalItems > 0 && (
          <View style={styles.badgeContainer}>
            <ThemedText style={{ color: "#6366F1" }}>{totalItems}</ThemedText>
          </View>
        )}
      </View>

      {/* Empty State */}
      {items.length === 0 ? (
        <CartEmptyState />
      ) : (
        <View style={styles.content}>
          {/* Cart Items List */}
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <CartItemCard item={item} onUpdateQuantity={updateItemQuantity} onRemove={handleRemoveItem} />}
            scrollEnabled={true}
            nestedScrollEnabled={true}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />

          {/* Summary & Checkout */}
          <CartSummary totalPrice={totalPrice} totalItems={totalItems} onCheckout={handleCheckout} onContinueShopping={handleContinueShopping} isLoading={isCheckingOut} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#252535",
  },
  badgeContainer: {
    backgroundColor: "#6366F120",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  content: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
});
