import { useRouter } from "expo-router";
import { get, ref, update } from "firebase/database";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../../lib/firebase";
import type { SellerBusinessType } from "../../types/seller";

export default function SellScreen() {
  const router = useRouter();

  const [businessType, setBusinessType] = useState<SellerBusinessType | null>(null);
  const [namaToko, setNamaToko] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [alamat, setAlamat] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [profileCreatedAt, setProfileCreatedAt] = useState(Date.now());
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    const loadExistingProfile = async () => {
      const user = auth.currentUser;
      if (!user) {
        router.replace("/signin");
        return;
      }

      try {
        const snapshot = await get(ref(db, `users/${user.uid}`));
        if (!active || !snapshot.exists()) return;

        const userData = snapshot.val();
        const profile = userData.sellerProfile ?? {};
        if (userData.role === "jasa") {
          router.replace("/jasa-provider");
          return;
        }
        if (userData.role === "driver") {
          router.replace("/(driver)");
          return;
        }
        if (userData.role !== "user" && userData.role !== "seller") {
          setProfileError("Akun ini tidak dapat mendaftar sebagai seller.");
          return;
        }
        if (userData.role === "seller") {
          if (profile.businessType === "product") {
            router.replace("/seller/dashboard");
            return;
          }
          if (profile.businessType === "service") {
            router.replace("/jasa-provider");
            return;
          }
        }

        setNamaToko(profile.namaToko ?? "");
        setWhatsapp(profile.whatsapp ?? "");
        setAlamat(profile.alamat ?? "");
        setDeskripsi(profile.deskripsi ?? "");
        if (typeof profile.createdAt === "number") setProfileCreatedAt(profile.createdAt);
      } catch (error) {
        if (active) {
          setProfileError(error instanceof Error ? error.message : "Gagal memuat data akun.");
        }
      } finally {
        if (active) setLoadingProfile(false);
      }
    };

    void loadExistingProfile();
    return () => {
      active = false;
    };
  }, [router]);

  const handleDaftarSeller = async () => {
    if (!businessType) {
      Alert.alert("Validasi", "Pilih jenis jualan terlebih dahulu.");
      return;
    }
    if (!namaToko.trim() || !whatsapp.trim() || !alamat.trim()) {
      Alert.alert("Validasi", "Nama toko, WhatsApp, dan alamat wajib diisi.");
      return;
    }

    try {
      setLoading(true);

      const user = auth.currentUser;

      if (!user) {
        Alert.alert("Error", "User tidak ditemukan");
        return;
      }

      await update(ref(db), {
        [`users/${user.uid}/role`]: "seller",
        [`users/${user.uid}/sellerProfile/businessType`]: businessType,
        [`users/${user.uid}/sellerProfile/namaToko`]: namaToko.trim(),
        [`users/${user.uid}/sellerProfile/whatsapp`]: whatsapp.trim(),
        [`users/${user.uid}/sellerProfile/alamat`]: alamat.trim(),
        [`users/${user.uid}/sellerProfile/deskripsi`]: deskripsi.trim(),
        [`users/${user.uid}/sellerProfile/createdAt`]: profileCreatedAt,
      });

      Alert.alert("Berhasil", "Profil usaha berhasil disimpan.");
      router.replace(businessType === "service" ? "/jasa-provider" : "/seller/dashboard");
    } catch (error) {
      Alert.alert("Error", error instanceof Error ? error.message : "Gagal menyimpan profil usaha.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top"]}>
        {loadingProfile ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2ecc71" />
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>Daftar Sebagai Penjual</Text>
            {profileError ? <Text style={styles.errorText}>{profileError}</Text> : null}

            <Text style={styles.label}>Jenis jualan</Text>
            <View style={styles.typeOptions}>
              {([
                { value: "product", label: "Produk", description: "Menjual barang" },
                { value: "service", label: "Jasa", description: "Menawarkan layanan" },
              ] as const).map((option) => {
                const selected = businessType === option.value;
                return (
                  <TouchableOpacity
                    key={option.value}
                    style={[styles.typeOption, selected && styles.typeOptionSelected]}
                    onPress={() => setBusinessType(option.value)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                  >
                    <Text style={[styles.typeOptionTitle, selected && styles.typeOptionTitleSelected]}>
                      {option.label}
                    </Text>
                    <Text style={styles.typeOptionDescription}>{option.description}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>{businessType === "service" ? "Nama Usaha Jasa" : "Nama Toko / Usaha"}</Text>
            <TextInput
              style={styles.input}
              placeholder={businessType === "service" ? "Masukkan nama usaha jasa" : "Masukkan nama toko"}
              value={namaToko}
              onChangeText={setNamaToko}
            />

            <Text style={styles.label}>No WhatsApp</Text>
            <TextInput
              style={styles.input}
              placeholder="08xxxxxxxx"
              keyboardType="phone-pad"
              value={whatsapp}
              onChangeText={setWhatsapp}
            />

            <Text style={styles.label}>Alamat</Text>
            <TextInput
              style={styles.input}
              placeholder="Alamat lengkap"
              value={alamat}
              onChangeText={setAlamat}
            />

            <Text style={styles.label}>Deskripsi Toko</Text>
            <TextInput
              style={[styles.input, { height: 100 }]}
              placeholder="Ceritakan tentang toko kamu"
              multiline
              value={deskripsi}
              onChangeText={setDeskripsi}
            />

            <TouchableOpacity
              style={[styles.button, (loading || !businessType || Boolean(profileError)) && styles.buttonDisabled]}
              onPress={handleDaftarSeller}
              disabled={loading || !businessType || Boolean(profileError)}
            >
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Daftar Sekarang</Text>}
            </TouchableOpacity>
          </ScrollView>
        )}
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
  loadingContainer: { flex: 1, alignItems: "center", justifyContent: "center" },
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
  typeOptions: { flexDirection: "row", gap: 10, marginBottom: 8 },
  typeOption: { flex: 1, borderWidth: 1, borderColor: "#ddd", borderRadius: 10, padding: 12 },
  typeOptionSelected: { borderColor: "#2ecc71", backgroundColor: "#f0fdf4" },
  typeOptionTitle: { fontSize: 15, fontWeight: "700", color: "#333" },
  typeOptionTitleSelected: { color: "#15803d" },
  typeOptionDescription: { fontSize: 12, color: "#666", marginTop: 4 },
  button: {
    backgroundColor: "#2ecc71",
    marginTop: 30,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonDisabled: { opacity: 0.6 },
  errorText: { color: "#b91c1c", fontSize: 13, marginBottom: 10 },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
