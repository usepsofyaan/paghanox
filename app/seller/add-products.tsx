import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { getDatabase, push, ref, update } from "firebase/database";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { auth } from "../../lib/firebase";
import { isCloudinaryConfigured, pickImageFromGallery, takePhotoWithCamera, uploadToCloudinary } from "../../lib/services/imageService";
import { getCurrentSellerBusinessType, requireSellerBusinessType } from "../../lib/services/sellerAccess";

export default function AddProductsScreen() {
  const router = useRouter();

  const [checkingAccess, setCheckingAccess] = useState(true);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState(""); // Cloudinary URL
  const [imageUri, setImageUri] = useState(""); // Local URI for preview
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    let active = true;
    const checkAccess = async () => {
      try {
        const businessType = await getCurrentSellerBusinessType();
        if (!active) return;
        if (businessType === "product") {
          setCheckingAccess(false);
          return;
        }
        Alert.alert(
          "Akses dibatasi",
          businessType === "service"
            ? "Akun seller jasa tidak dapat menambahkan produk."
            : "Lengkapi jenis usaha seller terlebih dahulu.",
        );
        router.replace(businessType === "service" ? "/jasa-provider" : "/seller/sell");
      } catch (error) {
        if (!active) return;
        Alert.alert("Akses ditolak", error instanceof Error ? error.message : "Silakan masuk terlebih dahulu.");
        router.replace("/signin");
      }
    };

    void checkAccess();
    return () => {
      active = false;
    };
  }, [router]);

  // Show image picker options (Camera or Gallery)
  const showImagePickerOptions = () => {
    Alert.alert("Pilih Gambar", "Pilih sumber gambar produk", [
      { text: "Kamera", onPress: handleTakePhoto },
      { text: "Galeri", onPress: handlePickImage },
      { text: "Batal", style: "cancel" },
    ]);
  };

  // Pick image from gallery
  const handlePickImage = async () => {
    try {
      const uri = await pickImageFromGallery();
      if (uri) {
        setImageUri(uri);
        await uploadImage(uri);
      }
    } catch (error: any) {
      Alert.alert("Error", error.message || "Gagal memilih gambar");
    }
  };

  // Take photo with camera
  const handleTakePhoto = async () => {
    try {
      const uri = await takePhotoWithCamera();
      if (uri) {
        setImageUri(uri);
        await uploadImage(uri);
      }
    } catch (error: any) {
      Alert.alert("Error", error.message || "Gagal mengambil foto");
    }
  };

  // Upload image to Cloudinary
  const uploadImage = async (uri: string) => {
    // Check if Cloudinary is configured
    if (!isCloudinaryConfigured()) {
      Alert.alert("Konfigurasi Required", "Cloudinary belum disetup. Check file .env atau gunakan URL manual.");
      // Still set image URI for preview even without upload
      setImage(uri);
      return;
    }

    try {
      setUploadingImage(true);

      const result = await uploadToCloudinary(uri, {
        folder: "paghanox_products",
      });

      // Store Cloudinary URL
      setImage(result.secure_url);

      Alert.alert("Sukses", "Gambar berhasil diupload!");
    } catch (error: any) {
      console.error("Upload error:", error);
      Alert.alert("Error", "Gagal upload gambar: " + (error.message || "Unknown error"));
    } finally {
      setUploadingImage(false);
    }
  };

  // Remove current image
  const handleRemoveImage = () => {
    Alert.alert("Hapus Gambar", "Yakin hapus gambar ini?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: () => {
          setImage("");
          setImageUri("");
        },
      },
    ]);
  };

  // Submit product
  const handleAddProduct = async () => {
    if (!name || !price || !category || !stock) {
      Alert.alert("Validasi", "Lengkapi data produk");
      return;
    }

    // Image is optional, but recommended
    // if (!image) {
    //   Alert.alert("Validasi", "Gambar produk wajib diupload");
    //   return;
    // }

    try {
      setLoading(true);

      const db = getDatabase();
      const user = auth.currentUser;

      if (!user) {
        Alert.alert("Error", "User tidak login");
        return;
      }
      await requireSellerBusinessType("product");

      // Generate productId
      const newProductRef = push(ref(db, "products"));
      const productId = newProductRef.key;

      const productData = {
        name,
        price: Number(price),
        image: image || "", // Cloudinary URL or empty
        sellerId: user.uid,
        category,
        stock: Number(stock),
        createdAt: Date.now(),
      };

      // Multi-location update (Best Practice for Scalable)
      const updates: any = {};

      updates[`products/${productId}`] = productData;
      updates[`sellerProducts/${user.uid}/${productId}`] = true;
      updates[`productCategory/${category}/${productId}`] = true;

      await update(ref(db), updates);

      Alert.alert("Sukses", "Produk berhasil ditambahkan 🚀");

      // Reset form
      setName("");
      setPrice("");
      setImage("");
      setImageUri("");
      setCategory("");
      setStock("");

      router.back();
    } catch (err) {
      Alert.alert("Error", err instanceof Error ? err.message : "Gagal tambah produk");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top"]}>
        {checkingAccess ? (
          <View style={styles.accessLoading}>
            <ActivityIndicator size="large" color="#2563eb" />
          </View>
        ) : (
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.title}>Tambah Produk</Text>

          {/* Image Picker Section */}
          <Text style={styles.label}>Gambar Produk</Text>

          {imageUri || image ? (
            // Image Preview
            <View style={styles.imagePreviewContainer}>
              <Image source={{ uri: imageUri || image }} style={styles.imagePreview} resizeMode="cover" />

              {/* Upload Progress Overlay */}
              {uploadingImage && (
                <View style={styles.uploadOverlay}>
                  <ActivityIndicator color="#fff" size="large" />
                  <Text style={styles.uploadText}>Mengupload...</Text>
                </View>
              )}

              {/* Remove Button */}
              {!uploadingImage && (
                <TouchableOpacity style={styles.removeImageBtn} onPress={handleRemoveImage}>
                  <Ionicons name="close-circle" size={28} color="#ef4444" />
                </TouchableOpacity>
              )}
            </View>
          ) : (
            // Empty State - Tap to Add
            <TouchableOpacity style={styles.imagePickerBtn} onPress={showImagePickerOptions}>
              <Ionicons name="camera-outline" size={48} color="#9ca3af" />
              <Text style={styles.imagePickerText}>Tap untuk pilih gambar</Text>
              <Text style={styles.imagePickerSubtext}>Kamera atau Galeri</Text>
            </TouchableOpacity>
          )}

          {/* Upload Status */}
          {uploadingImage && (
            <View style={styles.uploadingContainer}>
              <ActivityIndicator color="#2563eb" size="small" />
              <Text style={styles.uploadingText}>Mengupload gambar ke Cloudinary...</Text>
            </View>
          )}

          {/* Form Fields */}
          <Text style={styles.label}>Nama Produk</Text>
          <TextInput style={styles.input} placeholder="Voucher Wifi Starlink" value={name} onChangeText={setName} />

          <Text style={styles.label}>Harga (Rp)</Text>
          <TextInput style={styles.input} placeholder="50000" keyboardType="numeric" value={price} onChangeText={setPrice} />

          <Text style={styles.label}>Kategori</Text>
          <TextInput style={styles.input} placeholder="internet / listrik" value={category} onChangeText={setCategory} />

          <Text style={styles.label}>Stok</Text>
          <TextInput style={styles.input} placeholder="100" keyboardType="numeric" value={stock} onChangeText={setStock} />

          {/* Submit Button */}
          <TouchableOpacity style={[styles.button, (loading || uploadingImage) && styles.buttonDisabled]} onPress={handleAddProduct} disabled={loading || uploadingImage}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Simpan Produk</Text>}
          </TouchableOpacity>
        </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  accessLoading: { flex: 1, alignItems: "center", justifyContent: "center" },
  container: {
    padding: 20,
    backgroundColor: "#f3f4f6",
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 20,
    color: "#111827",
  },
  label: {
    marginTop: 12,
    marginBottom: 6,
    fontWeight: "500",
    color: "#374151",
  },
  input: {
    backgroundColor: "white",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    fontSize: 16,
  },

  // Image Picker Styles
  imagePickerBtn: {
    backgroundColor: "#f9fafb",
    borderWidth: 2,
    borderColor: "#e5e7eb",
    borderStyle: "dashed",
    borderRadius: 12,
    padding: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  imagePickerText: {
    marginTop: 8,
    fontSize: 16,
    color: "#6b7280",
    fontWeight: "500",
  },
  imagePickerSubtext: {
    marginTop: 4,
    fontSize: 12,
    color: "#9ca3af",
  },
  imagePreviewContainer: {
    position: "relative",
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#f3f4f6",
  },
  imagePreview: {
    width: "100%",
    height: 200,
    borderRadius: 12,
  },
  uploadOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
  },
  uploadText: {
    color: "#fff",
    marginTop: 8,
    fontWeight: "600",
    fontSize: 14,
  },
  removeImageBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "#fff",
    borderRadius: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  uploadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    padding: 12,
    backgroundColor: "#eff6ff",
    borderRadius: 8,
  },
  uploadingText: {
    marginLeft: 8,
    color: "#2563eb",
    fontSize: 14,
  },

  // Button Styles
  button: {
    backgroundColor: "#2563eb",
    padding: 16,
    borderRadius: 14,
    marginTop: 30,
    alignItems: "center",
  },
  buttonDisabled: {
    backgroundColor: "#93c5fd",
  },
  buttonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
});
