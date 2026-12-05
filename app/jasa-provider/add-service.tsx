import { useRouter } from "expo-router";
import { get, ref } from "firebase/database";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "@/lib/firebase";
import { listenJasaCategories, publishJasaService } from "@/lib/services/jasaService";
import { requireSellerBusinessType } from "@/lib/services/sellerAccess";
import type { JasaCategory } from "@/types/jasa";

const COLORS = {
  primary: "#6366F1",
  background: "#F8FAFC",
  text: "#1E293B",
  secondaryText: "#64748B",
  white: "#FFFFFF",
};

export default function JasaProviderAddServiceScreen() {
  const router = useRouter();
  const [categories, setCategories] = useState<JasaCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [providerName, setProviderName] = useState("");
  const [providerArea, setProviderArea] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const unsubscribe = listenJasaCategories((data) => {
      if (!active) return;
      setCategories(data);
      if (data.length > 0) setSelectedCategory((current) => current || data[0].id);
      setLoading(false);
    }, (listenerError) => {
      if (!active) return;
      setError(listenerError.message);
      setLoading(false);
    });

    const loadProvider = async () => {
      const uid = auth.currentUser?.uid;
      if (!uid) {
        setError("Silakan masuk dengan akun penyedia jasa.");
        return;
      }

      try {
        await requireSellerBusinessType("service");
        if (!active) return;
        const [userSnapshot, providerSnapshot] = await Promise.all([
          get(ref(db, `users/${uid}`)),
          get(ref(db, `jasaProviders/${uid}`)),
        ]);
        if (!active) return;
        if (!userSnapshot.exists()) {
          setError("Akun ini belum terdaftar sebagai penyedia jasa.");
          return;
        }

        const userData = userSnapshot.val();
        const providerData = providerSnapshot.val() ?? {};
        setProviderName(providerData.displayName ?? userData.namaLengkap ?? userData.sellerProfile?.namaToko ?? "");
        setProviderArea(providerData.area ?? userData.sellerProfile?.alamat ?? "");
      } catch (loadError) {
        if (!active) return;
        setError(loadError instanceof Error ? loadError.message : "Gagal memuat profil penyedia.");
      }
    };

    loadProvider();
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const handlePublish = async () => {
    const priceFrom = Number(price);
    if (!selectedCategory || !name.trim() || !description.trim() || !providerName.trim() || !providerArea.trim()) {
      Alert.alert("Data belum lengkap", "Isi semua informasi layanan dan profil penyedia.");
      return;
    }
    if (!Number.isFinite(priceFrom) || priceFrom <= 0) {
      Alert.alert("Harga tidak valid", "Masukkan harga mulai yang lebih besar dari 0.");
      return;
    }

    try {
      setSaving(true);
      await publishJasaService({
        name,
        categoryId: selectedCategory,
        description,
        priceFrom,
        providerName,
        providerArea,
      });
      Alert.alert("Berhasil", "Layanan berhasil dipublikasikan.");
      router.back();
    } catch (saveError) {
      Alert.alert(
        "Gagal menyimpan layanan",
        saveError instanceof Error ? saveError.message : "Terjadi kesalahan saat menyimpan layanan.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.backLink} onPress={() => router.back()}>
          <Text style={styles.backText}>‹  Kembali ke pesanan</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Publikasikan layanan</Text>
        <Text style={styles.subtitle}>Layanan aktif akan tampil di katalog Jasaku.</Text>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <Text style={styles.label}>Kategori</Text>
        {categories.length > 0 ? (
          <View style={styles.categoryList}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[styles.categoryChip, selectedCategory === category.id && styles.categoryChipSelected]}
                onPress={() => setSelectedCategory(category.id)}
              >
                <Text style={[styles.categoryText, selectedCategory === category.id && styles.categoryTextSelected]}>
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <Text style={styles.errorText}>Kategori jasa belum tersedia di RTDB.</Text>
        )}

        <Text style={styles.label}>Nama layanan</Text>
        <TextInput value={name} onChangeText={setName} placeholder="Contoh: Bersih rumah" style={styles.input} />
        <Text style={styles.label}>Deskripsi</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Jelaskan cakupan layanan"
          style={[styles.input, styles.multiline]}
          multiline
        />
        <Text style={styles.label}>Harga mulai (Rp)</Text>
        <TextInput
          value={price}
          onChangeText={setPrice}
          placeholder="50000"
          keyboardType="number-pad"
          style={styles.input}
        />
        <Text style={styles.label}>Nama penyedia</Text>
        <TextInput value={providerName} onChangeText={setProviderName} placeholder="Nama penyedia jasa" style={styles.input} />
        <Text style={styles.label}>Area layanan</Text>
        <TextInput value={providerArea} onChangeText={setProviderArea} placeholder="Kota atau wilayah layanan" style={styles.input} />

        <TouchableOpacity
          style={[styles.submitButton, (saving || Boolean(error) || categories.length === 0) && styles.disabledButton]}
          onPress={handlePublish}
          disabled={saving || Boolean(error) || categories.length === 0}
        >
          {saving ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.submitText}>Publikasikan</Text>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.background },
  content: { padding: 20, paddingBottom: 40 },
  backLink: { marginBottom: 20 },
  backText: { color: COLORS.primary, fontWeight: "700" },
  title: { color: COLORS.text, fontSize: 23, fontWeight: "800" },
  subtitle: { color: COLORS.secondaryText, fontSize: 13, marginTop: 6, marginBottom: 22 },
  label: { color: COLORS.text, fontSize: 13, fontWeight: "700", marginBottom: 8, marginTop: 10 },
  input: { minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: "#E2E8F0", backgroundColor: COLORS.white, paddingHorizontal: 13, paddingVertical: 12, color: COLORS.text, marginBottom: 8 },
  multiline: { minHeight: 88, textAlignVertical: "top" },
  categoryList: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 6 },
  categoryChip: { paddingHorizontal: 12, paddingVertical: 9, borderRadius: 18, borderWidth: 1, borderColor: "#CBD5E1", backgroundColor: COLORS.white },
  categoryChipSelected: { backgroundColor: "#EEF2FF", borderColor: COLORS.primary },
  categoryText: { color: COLORS.secondaryText, fontSize: 12, fontWeight: "600" },
  categoryTextSelected: { color: COLORS.primary },
  submitButton: { minHeight: 50, borderRadius: 12, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center", marginTop: 18 },
  submitText: { color: COLORS.white, fontWeight: "700" },
  disabledButton: { opacity: 0.55 },
  errorText: { color: "#B91C1C", fontSize: 13, marginVertical: 12 },
});
