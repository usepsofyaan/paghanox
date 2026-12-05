import { useRouter } from "expo-router";
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import SellerProductCard from "../../components/SellerProductCard";
import useSellerProducts from "../../hooks/use-seller-products";

export default function SellerProductsScreen() {
  const { products, loading, error, deleteProduct } = useSellerProducts();
  const router = useRouter();

  const confirmDelete = (item: any) => {
    Alert.alert("Hapus", "Yakin hapus produk?", [
      { text: "Batal" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteProduct(item);
          } catch (error) {
            Alert.alert("Gagal menghapus produk", error instanceof Error ? error.message : "Terjadi kesalahan.");
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={{ flex: 1 }}>
        <SafeAreaView style={{ flex: 1 }}>
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#2563eb" />
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView style={styles.container} edges={["top"]}>
      <Text style={styles.title}>Produk Saya</Text>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <SellerProductCard item={item} onEdit={() => router.push(`/seller/add-products`)} onDelete={() => confirmDelete(item)} />}
        ListEmptyComponent={
          <View style={styles.center}>
            <Text>Belum ada produk</Text>
          </View>
        }
      />
    </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f4f6",
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 16,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: { color: "#B91C1C", marginBottom: 12 },
});
