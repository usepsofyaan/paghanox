import { useRouter } from "expo-router";
import { getDatabase, push, ref, update } from "firebase/database";
import { useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth } from "../../lib/firebase";

export default function AddProductsScreen() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState("");
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAddProduct = async () => {
    if (!name || !price || !category || !stock) {
      Alert.alert("Validasi", "Lengkapi data produk");
      return;
    }

    try {
      setLoading(true);

      const db = getDatabase();
      const user = auth.currentUser;

      if (!user) {
        Alert.alert("Error", "User tidak login");
        return;
      }

      // 🔥 generate productId
      const newProductRef = push(ref(db, "products"));
      const productId = newProductRef.key;

      const productData = {
        name,
        price: Number(price),
        image: image || "",
        sellerId: user.uid,
        category,
        stock: Number(stock),
        createdAt: Date.now(),
      };

      // 🔥 MULTI LOCATION UPDATE (BEST PRACTICE SCALABLE)
      const updates: any = {};

      updates[`products/${productId}`] = productData;
      updates[`sellerProducts/${user.uid}/${productId}`] = true;
      updates[`productCategory/${category}/${productId}`] = true;

      await update(ref(db), updates);

      Alert.alert("Sukses", "Produk berhasil ditambahkan 🚀");

      setName("");
      setPrice("");
      setImage("");
      setCategory("");
      setStock("");

      router.back();
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Gagal tambah produk");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top"]}>
        <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Tambah Produk</Text>

      <Text style={styles.label}>Nama Produk</Text>
      <TextInput style={styles.input} placeholder="Voucher Wifi Starlink" value={name} onChangeText={setName} />

      <Text style={styles.label}>Harga</Text>
      <TextInput style={styles.input} placeholder="50000" keyboardType="numeric" value={price} onChangeText={setPrice} />

      <Text style={styles.label}>Image URL</Text>
      <TextInput style={styles.input} placeholder="https://..." value={image} onChangeText={setImage} />

      <Text style={styles.label}>Kategori</Text>
      <TextInput style={styles.input} placeholder="internet / listrik" value={category} onChangeText={setCategory} />

      <Text style={styles.label}>Stock</Text>
      <TextInput style={styles.input} placeholder="100" keyboardType="numeric" value={stock} onChangeText={setStock} />

      <TouchableOpacity style={styles.button} onPress={handleAddProduct}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Simpan Produk</Text>}
      </TouchableOpacity>
    </ScrollView>
    </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#f3f4f6",
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 20,
  },
  label: {
    marginTop: 12,
    marginBottom: 6,
    fontWeight: "500",
  },
  input: {
    backgroundColor: "white",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  button: {
    backgroundColor: "#2563eb",
    padding: 16,
    borderRadius: 14,
    marginTop: 30,
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
});
