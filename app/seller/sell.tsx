import { useRouter } from "expo-router";
import { getDatabase, ref, update } from "firebase/database";
import { useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth } from "../../lib/firebase";

export default function SellScreen() {
  const router = useRouter();

  const [namaToko, setNamaToko] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [alamat, setAlamat] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [loading, setLoading] = useState(false);

  const handleDaftarSeller = async () => {
    if (!namaToko || !whatsapp || !alamat) {
      Alert.alert("Validasi", "Semua field wajib diisi");
      return;
    }

    try {
      setLoading(true);

      const user = auth.currentUser;

      if (!user) {
        Alert.alert("Error", "User tidak ditemukan");
        return;
      }

      const db = getDatabase();

      await update(ref(db, "users/" + user.uid), {
        role: "seller",
        sellerProfile: {
          namaToko,
          whatsapp,
          alamat,
          deskripsi,
          createdAt: Date.now(),
        },
      });

      Alert.alert("Berhasil", "Sekarang kamu adalah penjual 🎉");

      router.replace("/seller/dashboard");
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top"]}>
        <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Daftar Sebagai Penjual</Text>

      <Text style={styles.label}>Nama Toko</Text>
      <TextInput style={styles.input} placeholder="Masukkan nama toko" value={namaToko} onChangeText={setNamaToko} />

      <Text style={styles.label}>No WhatsApp</Text>
      <TextInput style={styles.input} placeholder="08xxxxxxxx" keyboardType="phone-pad" value={whatsapp} onChangeText={setWhatsapp} />

      <Text style={styles.label}>Alamat</Text>
      <TextInput style={styles.input} placeholder="Alamat lengkap" value={alamat} onChangeText={setAlamat} />

      <Text style={styles.label}>Deskripsi Toko</Text>
      <TextInput style={[styles.input, { height: 100 }]} placeholder="Ceritakan tentang toko kamu" multiline value={deskripsi} onChangeText={setDeskripsi} />

      <TouchableOpacity style={styles.button} onPress={handleDaftarSeller} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Daftar Sekarang</Text>}
      </TouchableOpacity>
    </ScrollView>
    </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#fff",
    flexGrow: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 25,
  },
  label: {
    fontSize: 14,
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
  },
  button: {
    backgroundColor: "#2ecc71",
    marginTop: 30,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
