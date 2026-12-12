import { useRouter } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { child, get, ref, update } from "firebase/database";
import { useRef, useState } from "react";
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { ImagePickerAsset } from "expo-image-picker";
import { useAppDispatch } from "../hooks/redux";
import { auth, db } from "../lib/firebase";
import {
  pickDriverDocumentFromGallery,
  takeDriverDocumentPhoto,
  uploadDriverDocument,
  validateDriverDocumentImage,
} from "../lib/services/driverDocumentService";
import type { DriverDocumentType } from "../lib/services/driverDocumentService";
import { setUser } from "../redux/slices/authSlices";

export default function SignupDriverScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  // Form state
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const createdUidRef = useRef<string | null>(null);

  // Step 1: Account Data (pre-filled from signup page)
  const [namaLengkap, setNamaLengkap] = useState("");
  const [username, setUsername] = useState("");
  const [noHP, setNoHP] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Step 2: Identity
  const [documentImages, setDocumentImages] = useState<
    Record<DriverDocumentType, ImagePickerAsset | null>
  >({
    selfie: null,
    sim: null,
    stnk: null,
  });
  const [simNumber, setSimNumber] = useState("");

  // Step 3: Vehicle
  const [vehicleName, setVehicleName] = useState("");
  const [plateNumber, setPlateNumber] = useState("");

  // Step 4: Services
  const [services, setServices] = useState({
    goobar: false,
    foodper: false,
    gojper: false,
  });

  // Validation for each step
  const validateStep = (currentStep: number): boolean => {
    switch (currentStep) {
      case 1:
        if (!namaLengkap.trim()) {
          Alert.alert("Perhatian", "Nama lengkap wajib diisi");
          return false;
        }
        if (!username.trim()) {
          Alert.alert("Perhatian", "Username wajib diisi");
          return false;
        }
        if (!noHP.trim()) {
          Alert.alert("Perhatian", "No. HP wajib diisi");
          return false;
        }
        if (!email.trim()) {
          Alert.alert("Perhatian", "Email wajib diisi");
          return false;
        }
        const emailRegex = /\S+@\S+\.\S+/;
        if (!emailRegex.test(email)) {
          Alert.alert("Perhatian", "Format email tidak valid");
          return false;
        }
        if (password.length < 6) {
          Alert.alert("Perhatian", "Password minimal 6 karakter");
          return false;
        }
        if (password !== confirmPassword) {
          Alert.alert("Perhatian", "Konfirmasi password tidak sesuai");
          return false;
        }
        return true;

      case 2:
        if (!simNumber.trim()) {
          Alert.alert("Perhatian", "Nomor SIM C wajib diisi");
          return false;
        }
        if (simNumber.length < 12) {
          Alert.alert("Perhatian", "Nomor SIM C minimal 12 digit");
          return false;
        }
        if (!documentImages.selfie || !documentImages.sim) {
          Alert.alert("Perhatian", "Foto selfie dan foto SIM C wajib diunggah");
          return false;
        }
        return true;

      case 3:
        if (!vehicleName.trim()) {
          Alert.alert("Perhatian", "Nama kendaraan wajib diisi");
          return false;
        }
        if (!plateNumber.trim()) {
          Alert.alert("Perhatian", "Nomor polisi wajib diisi");
          return false;
        }
        if (!documentImages.stnk) {
          Alert.alert("Perhatian", "Foto STNK wajib diunggah");
          return false;
        }
        return true;

      case 4:
        if (!services.goobar && !services.foodper && !services.gojper) {
          Alert.alert("Perhatian", "Pilih minimal satu layanan");
          return false;
        }
        return true;

      default:
        return true;
    }
  };

  // Check username exists
  const checkUsernameExists = async () => {
    const snapshot = await get(child(ref(db), "users"));
    if (snapshot.exists()) {
      const users = snapshot.val() as Record<string, { username?: string }>;
      return Object.values(users).some(
        (user) => user.username === username.trim().toLowerCase(),
      );
    }
    return false;
  };

  // Handle next step
  const handleNext = () => {
    if (validateStep(step)) {
      if (step < 4) {
        setStep(step + 1);
      } else {
        handleSubmit();
      }
    }
  };

  // Handle previous step
  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else if (createdUidRef.current) {
      Alert.alert(
        "Pendaftaran belum selesai",
        "Akun sudah dibuat. Tetap di formulir ini dan coba unggah dokumen lagi.",
      );
    } else {
      router.back();
    }
  };

  const pickDriverDocument = async (
    documentType: DriverDocumentType,
    source: "camera" | "gallery",
  ) => {
    try {
      const asset =
        source === "camera"
          ? await takeDriverDocumentPhoto()
          : await pickDriverDocumentFromGallery();
      if (!asset) return;

      validateDriverDocumentImage(asset);
      setDocumentImages((current) => ({ ...current, [documentType]: asset }));
    } catch (error) {
      Alert.alert(
        "Gagal memilih foto",
        error instanceof Error ? error.message : "Tidak dapat memilih foto.",
      );
    }
  };

  const showDocumentPickerOptions = (documentType: DriverDocumentType) => {
    Alert.alert("Pilih Foto", "Ambil foto atau pilih dari galeri.", [
      { text: "Kamera", onPress: () => void pickDriverDocument(documentType, "camera") },
      { text: "Galeri", onPress: () => void pickDriverDocument(documentType, "gallery") },
      { text: "Batal", style: "cancel" },
    ]);
  };

  const renderDocumentUpload = (
    documentType: DriverDocumentType,
    label: string,
    icon: string,
    hint: string,
  ) => {
    const asset = documentImages[documentType];

    return (
      <View style={styles.uploadSection}>
        <Text style={styles.label}>{label}</Text>
        <TouchableOpacity
          style={styles.uploadBtn}
          onPress={() => showDocumentPickerOptions(documentType)}
          activeOpacity={0.85}
        >
          {asset ? (
            <Image source={{ uri: asset.uri }} style={styles.uploadPreview} resizeMode="contain" />
          ) : (
            <Text style={styles.uploadIcon}>{icon}</Text>
          )}
          <Text style={styles.uploadText}>{asset ? "Ganti Foto" : `Pilih ${label}`}</Text>
          <Text style={styles.uploadHint}>
            {asset ? asset.fileName || "Foto siap diunggah" : hint}
          </Text>
        </TouchableOpacity>
        {asset && (
          <TouchableOpacity
            onPress={() => setDocumentImages((current) => ({ ...current, [documentType]: null }))}
          >
            <Text style={styles.removeUploadText}>Hapus foto</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  // Submit registration
  const handleSubmit = async () => {
    try {
      setLoading(true);

      if (!documentImages.selfie || !documentImages.sim || !documentImages.stnk) {
        Alert.alert("Perhatian", "Foto selfie, SIM C, dan STNK wajib dipilih");
        return;
      }

      let user = auth.currentUser;
      if (createdUidRef.current) {
        if (
          !user ||
          user.uid !== createdUidRef.current ||
          user.email?.toLowerCase() !== email.trim().toLowerCase()
        ) {
          throw new Error("Sesi akun pendaftaran berubah. Silakan mulai ulang pendaftaran.");
        }
      } else {
        const usernameExists = await checkUsernameExists();
        if (usernameExists) {
          Alert.alert("Gagal", "Username sudah digunakan");
          return;
        }

        const userCredential = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
        user = userCredential.user;
        createdUidRef.current = user.uid;
      }

      if (!user) throw new Error("Akun belum berhasil dibuat.");

      const idToken = await user.getIdToken();
      const selfieUpload = await uploadDriverDocument(
        documentImages.selfie,
        "selfie",
        idToken,
      );
      const simUpload = await uploadDriverDocument(documentImages.sim, "sim", idToken);
      const stnkUpload = await uploadDriverDocument(documentImages.stnk, "stnk", idToken);

      const now = Date.now();
      const registrationUpdates: Record<string, unknown> = {
        [`users/${user.uid}`]: {
          uid: user.uid,
          namaLengkap: namaLengkap.trim(),
          username: username.trim().toLowerCase(),
          email: email.trim(),
          noHP: noHP.trim(),
          fotoProfil: "",
          role: "driver",
          isVerified: false,
          createdAt: now,
          updatedAt: now,
        },
        [`drivers/${user.uid}`]: {
          uid: user.uid,
          identity: {
            selfieFileId: selfieUpload.fileId,
            simNumber: simNumber.trim(),
            simImageFileId: simUpload.fileId,
            isIdentityVerified: false,
            identityVerifiedAt: null,
          },
          vehicle: {
            name: vehicleName.trim(),
            plateNumber: plateNumber.trim().toUpperCase(),
            stnkImageFileId: stnkUpload.fileId,
            isVehicleVerified: false,
            vehicleVerifiedAt: null,
          },
          services: {
            goobar: services.goobar,
            foodper: services.foodper,
            gojper: services.gojper,
          },
          status: {
            registrationStep: 4,
            isAccountComplete: true,
            isActive: false,
            rejectionReason: null,
          },
          verification: {
            overallStatus: "pending",
            submittedAt: now,
            reviewStartedAt: null,
            approvedAt: null,
            rejectedAt: null,
            suspendedAt: null,
            verifiedBy: null,
            verifiedAt: null,
          },
          createdAt: now,
          updatedAt: now,
        },
      };

      if (services.goobar) {
        registrationUpdates[`driverServices/goobar/${user.uid}`] = true;
      }
      if (services.foodper) {
        registrationUpdates[`driverServices/foodper/${user.uid}`] = true;
      }
      if (services.gojper) {
        registrationUpdates[`driverServices/gojper/${user.uid}`] = true;
      }

      await update(ref(db), registrationUpdates);
      dispatch(
        setUser({
          uid: user.uid,
          email: user.email,
          namaLengkap: namaLengkap.trim(),
          saldo: 0,
          role: "driver",
        }),
      );

      // Navigate to success page
      router.replace("/signup-driver-success");
    } catch (error: unknown) {
      const errorCode =
        typeof error === "object" && error !== null && "code" in error
          ? error.code
          : undefined;
      if (errorCode === "auth/email-already-in-use") {
        Alert.alert("Gagal", "Email sudah digunakan");
      } else if (errorCode === "auth/invalid-email") {
        Alert.alert("Gagal", "Email tidak valid");
      } else if (errorCode === "auth/weak-password") {
        Alert.alert("Gagal", "Password terlalu lemah");
      } else {
        Alert.alert(
          "Gagal",
          error instanceof Error ? error.message : "Terjadi kesalahan saat mendaftar.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Toggle service
  const toggleService = (service: "goobar" | "foodper" | "gojper") => {
    setServices((prev) => ({
      ...prev,
      [service]: !prev[service],
    }));
  };

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView style={styles.container} edges={["top"]}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {/* ── Header / Brand ── */}
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <View style={styles.logoMark}>
              <Text style={styles.logoMarkText}>Px</Text>
            </View>
            <Text style={styles.logoName}>Paghanox</Text>
          </View>
          <Text style={styles.heroTitle}>
            Bergabung{"\n"}
            <Text style={styles.heroAccent}>sebagai Driver</Text>
            {"\n"}sekarang.
          </Text>
          <Text style={styles.heroSub}>Lengkapi data diri untuk menjadi driver Paghanox.</Text>
        </View>

        {/* ── Card ── */}
        <View style={styles.card}>
          {/* Step Indicator */}
          <View style={styles.stepRow}>
            {[
              { num: 1, label: "Akun" },
              { num: 2, label: "Identitas" },
              { num: 3, label: "Kendaraan" },
              { num: 4, label: "Layanan" },
            ].map((item) => (
              <View key={item.num} style={styles.stepItem}>
                <View style={[styles.stepDot, step >= item.num && styles.stepDotActive]}>
                  <Text style={[styles.stepNum, step >= item.num && styles.stepNumActive]}>{item.num}</Text>
                </View>
                <Text style={[styles.stepLabel, step >= item.num && styles.stepLabelActive]}>{item.label}</Text>
              </View>
            ))}
          </View>

          {/* ── STEP 1: Account Data ── */}
          {step === 1 && (
            <>
              <Text style={styles.sectionTitle}>Data Akun</Text>

              <Text style={styles.label}>NAMA LENGKAP</Text>
              <View style={styles.inputWrap}>
                <TextInput style={styles.input} placeholder="Nama lengkap kamu" placeholderTextColor="#94A3B8" value={namaLengkap} onChangeText={setNamaLengkap} />
              </View>

              <Text style={styles.label}>USERNAME</Text>
              <View style={styles.inputWrap}>
                <TextInput style={styles.input} placeholder="username_kamu" placeholderTextColor="#94A3B8" value={username} onChangeText={setUsername} autoCapitalize="none" />
              </View>

              <Text style={styles.label}>NO. HANDPHONE</Text>
              <View style={styles.inputWrap}>
                <TextInput style={styles.input} placeholder="08xxxxxxxxxx" placeholderTextColor="#94A3B8" value={noHP} onChangeText={setNoHP} keyboardType="phone-pad" />
              </View>

              <Text style={styles.label}>EMAIL</Text>
              <View style={styles.inputWrap}>
                <TextInput style={styles.input} placeholder="nama@email.com" placeholderTextColor="#94A3B8" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
              </View>

              <Text style={styles.label}>PASSWORD</Text>
              <View style={styles.inputWrap}>
                <TextInput style={[styles.input, { paddingRight: 44 }]} placeholder="Min. 6 karakter" placeholderTextColor="#94A3B8" value={password} onChangeText={setPassword} secureTextEntry={!showPassword} />
                <Pressable style={styles.eyeBtn} onPress={() => setShowPassword((v) => !v)}>
                  <Text style={styles.eyeIcon}>{showPassword ? "🙈" : "👁"}</Text>
                </Pressable>
              </View>

              <Text style={styles.label}>KONFIRMASI PASSWORD</Text>
              <View style={styles.inputWrap}>
                <TextInput style={styles.input} placeholder="Ulangi password" placeholderTextColor="#94A3B8" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry={!showPassword} />
              </View>
            </>
          )}

          {/* ── STEP 2: Identity ── */}
          {step === 2 && (
            <>
              <Text style={styles.sectionTitle}>Verifikasi Identitas</Text>
              <Text style={styles.sectionSub}>Unggah foto selfie dan SIM C untuk verifikasi identitas Anda.</Text>

              <Text style={styles.label}>NOMOR SIM C</Text>
              <View style={styles.inputWrap}>
                <TextInput style={styles.input} placeholder="12 digit nomor SIM" placeholderTextColor="#94A3B8" value={simNumber} onChangeText={setSimNumber} keyboardType="number-pad" maxLength={16} />
              </View>

              {renderDocumentUpload("selfie", "FOTO SELFIE", "📷", "Maksimal 5 MB")}
              {renderDocumentUpload("sim", "FOTO SIM C", "🪪", "Pastikan foto jelas dan tidak buram")}

              <View style={styles.infoBox}>
                <Text style={styles.infoText}>
                  📋 Format JPG, PNG, atau WebP. Foto wajib terbaca jelas dan tidak terpotong.
                </Text>
              </View>
            </>
          )}

          {/* ── STEP 3: Vehicle ── */}
          {step === 3 && (
            <>
              <Text style={styles.sectionTitle}>Data Kendaraan</Text>
              <Text style={styles.sectionSub}>Lengkapi data kendaraan yang akan digunakan.</Text>

              <Text style={styles.label}>NAMA KENDARAAN</Text>
              <View style={styles.inputWrap}>
                <TextInput style={styles.input} placeholder="Contoh: Honda Vario 160 CBS ISS" placeholderTextColor="#94A3B8" value={vehicleName} onChangeText={setVehicleName} />
              </View>

              <Text style={styles.label}>NOMOR POLISI</Text>
              <View style={styles.inputWrap}>
                <TextInput style={styles.input} placeholder="Contoh: B 1234 ABC" placeholderTextColor="#94A3B8" value={plateNumber} onChangeText={(text) => setPlateNumber(text.toUpperCase())} autoCapitalize="characters" />
              </View>

              {renderDocumentUpload("stnk", "FOTO STNK", "📄", "Maksimal 5 MB")}

              <View style={styles.infoBox}>
                <Text style={styles.infoText}>
                  ⚠️ Kendaraan harus sesuai dengan data di STNK. Foto diunggah saat pendaftaran dikirim.
                </Text>
              </View>
            </>
          )}

          {/* ── STEP 4: Services ── */}
          {step === 4 && (
            <>
              <Text style={styles.sectionTitle}>Pilih Layanan</Text>
              <Text style={styles.sectionSub}>Pilih layanan yang ingin Anda layani.</Text>

              <TouchableOpacity
                style={[styles.serviceCard, services.goobar && styles.serviceCardActive]}
                onPress={() => toggleService("goobar")}
                activeOpacity={0.85}
              >
                <View style={styles.serviceHeader}>
                  <Text style={styles.serviceIcon}>📦</Text>
                  <View style={styles.serviceInfo}>
                    <Text style={styles.serviceName}>GOOBAR</Text>
                    <Text style={styles.serviceDesc}>Pengiriman Paket & Dokumen</Text>
                  </View>
                  <View style={[styles.checkbox, services.goobar && styles.checkboxActive]}>
                    {services.goobar && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                </View>
                <View style={styles.serviceFare}>
                  <Text style={styles.fareLabel}>Estimasi Fare:</Text>
                  <Text style={styles.fareValue}>Rp 5.000 + Rp 2.500/km</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.serviceCard, services.foodper && styles.serviceCardActive]}
                onPress={() => toggleService("foodper")}
                activeOpacity={0.85}
              >
                <View style={styles.serviceHeader}>
                  <Text style={styles.serviceIcon}>🍔</Text>
                  <View style={styles.serviceInfo}>
                    <Text style={styles.serviceName}>FOODPER</Text>
                    <Text style={styles.serviceDesc}>Pengiriman Makanan & Minuman</Text>
                  </View>
                  <View style={[styles.checkbox, services.foodper && styles.checkboxActive]}>
                    {services.foodper && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                </View>
                <View style={styles.serviceFare}>
                  <Text style={styles.fareLabel}>Estimasi Fare:</Text>
                  <Text style={styles.fareValue}>Rp 3.000 + Rp 2.000/km</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.serviceCard, services.gojper && styles.serviceCardActive]}
                onPress={() => toggleService("gojper")}
                activeOpacity={0.85}
              >
                <View style={styles.serviceHeader}>
                  <Text style={styles.serviceIcon}>🚕</Text>
                  <View style={styles.serviceInfo}>
                    <Text style={styles.serviceName}>GOJPER</Text>
                    <Text style={styles.serviceDesc}>Taksi / Ride-Hailing</Text>
                  </View>
                  <View style={[styles.checkbox, services.gojper && styles.checkboxActive]}>
                    {services.gojper && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                </View>
                <View style={styles.serviceFare}>
                  <Text style={styles.fareLabel}>Estimasi Fare:</Text>
                  <Text style={styles.fareValue}>Rp 3.500 + Rp 1.500/km</Text>
                </View>
              </TouchableOpacity>

              <View style={styles.termsRow}>
                <Text style={styles.termsText}>
                  Dengan mendaftar, kamu menyetujui <Text style={styles.termsLink}>Syarat & Ketentuan</Text> serta <Text style={styles.termsLink}>Kebijakan Privasi</Text> Paghanox.
                </Text>
              </View>
            </>
          )}

          {/* Navigation Buttons */}
          <View style={styles.navButtons}>
            <TouchableOpacity
              style={[styles.btnBack, loading && styles.btnDisabled]}
              onPress={handleBack}
              disabled={loading}
              activeOpacity={0.85}
            >
              <Text style={styles.btnBackText}>{step === 1 ? "Batal" : "Kembali"}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btnPrimary, loading && styles.btnDisabled]}
              onPress={handleNext}
              disabled={loading}
              activeOpacity={0.85}
            >
              <Text style={styles.btnPrimaryText}>
                {loading ? "Mengunggah dokumen..." : step === 4 ? "Daftar Sekarang" : "Lanjut"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Sign In link */}
          <View style={styles.signinRow}>
            <Text style={styles.signinText}>Sudah punya akun? </Text>
            <TouchableOpacity
              onPress={() => {
                if (createdUidRef.current) {
                  Alert.alert(
                    "Pendaftaran belum selesai",
                    "Akun sudah dibuat. Selesaikan pendaftaran driver terlebih dahulu.",
                  );
                  return;
                }
                router.push("/signin");
              }}
            >
              <Text style={styles.signinLink}>Masuk di sini</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0D0F14",
  },
  scroll: {
    flexGrow: 1,
    paddingBottom: 40,
  },

  /* Header */
  header: {
    paddingTop: 16,
    paddingHorizontal: 28,
    paddingBottom: 36,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 28,
  },
  logoMark: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#6366F1",
    alignItems: "center",
    justifyContent: "center",
  },
  logoMarkText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 15,
    letterSpacing: -0.5,
  },
  logoName: {
    color: "#F1F5F9",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  heroTitle: {
    color: "#F8FAFC",
    fontSize: 34,
    fontWeight: "800",
    lineHeight: 42,
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  heroAccent: {
    color: "#818CF8",
  },
  heroSub: {
    color: "#475569",
    fontSize: 14,
    lineHeight: 21,
  },

  /* Card */
  card: {
    marginHorizontal: 16,
    backgroundColor: "#F8FAFC",
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 32,
  },

  /* Step indicator */
  stepRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
    paddingHorizontal: 4,
  },
  stepItem: {
    alignItems: "center",
    gap: 6,
  },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },
  stepDotActive: {
    backgroundColor: "#6366F1",
  },
  stepNum: {
    fontSize: 12,
    fontWeight: "700",
    color: "#94A3B8",
  },
  stepNumActive: {
    color: "#fff",
  },
  stepLabel: {
    fontSize: 10,
    color: "#94A3B8",
    fontWeight: "500",
  },
  stepLabelActive: {
    color: "#6366F1",
  },

  /* Section */
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 4,
  },
  sectionSub: {
    fontSize: 13,
    color: "#94A3B8",
    marginBottom: 20,
    lineHeight: 20,
  },

  /* Form */
  label: {
    fontSize: 10,
    fontWeight: "600",
    color: "#475569",
    letterSpacing: 1,
    marginBottom: 6,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    marginBottom: 16,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: "#0F172A",
  },
  eyeBtn: {
    padding: 4,
  },
  eyeIcon: {
    fontSize: 14,
  },

  /* Upload Section */
  uploadSection: {
    marginBottom: 16,
  },
  uploadBtn: {
    backgroundColor: "#F1F5F9",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderStyle: "dashed",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
  },
  uploadPreview: {
    width: "100%",
    height: 160,
    marginBottom: 8,
  },
  uploadIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  uploadText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6366F1",
    marginBottom: 4,
  },
  uploadHint: {
    fontSize: 11,
    color: "#94A3B8",
    textAlign: "center",
  },
  removeUploadText: {
    color: "#EF4444",
    fontSize: 12,
    fontWeight: "600",
    textAlign: "right",
    marginTop: 6,
  },

  /* Info Box */
  infoBox: {
    backgroundColor: "#FEF3C7",
    borderRadius: 10,
    padding: 12,
    marginTop: 8,
  },
  infoText: {
    fontSize: 12,
    color: "#92400E",
    lineHeight: 18,
  },

  /* Service Card */
  serviceCard: {
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  serviceCardActive: {
    borderColor: "#6366F1",
    backgroundColor: "#EEF2FF",
  },
  serviceHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  serviceIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  serviceDesc: {
    fontSize: 12,
    color: "#64748B",
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxActive: {
    backgroundColor: "#6366F1",
    borderColor: "#6366F1",
  },
  checkmark: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  serviceFare: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  fareLabel: {
    fontSize: 12,
    color: "#64748B",
  },
  fareValue: {
    fontSize: 12,
    fontWeight: "600",
    color: "#10B981",
  },

  /* Terms */
  termsRow: {
    backgroundColor: "#EEF2FF",
    borderRadius: 10,
    padding: 12,
    marginTop: 8,
    marginBottom: 20,
  },
  termsText: {
    fontSize: 11,
    color: "#6366F1",
    lineHeight: 17,
  },
  termsLink: {
    fontWeight: "700",
    textDecorationLine: "underline",
  },

  /* Navigation Buttons */
  navButtons: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  btnBack: {
    flex: 1,
    backgroundColor: "#F1F5F9",
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: "center",
  },
  btnBackText: {
    color: "#64748B",
    fontSize: 15,
    fontWeight: "600",
  },
  btnPrimary: {
    flex: 2,
    backgroundColor: "#6366F1",
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: "center",
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  btnPrimaryText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.3,
  },

  /* Sign In link */
  signinRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  signinText: {
    fontSize: 12,
    color: "#94A3B8",
  },
  signinLink: {
    fontSize: 12,
    color: "#6366F1",
    fontWeight: "600",
  },
});
