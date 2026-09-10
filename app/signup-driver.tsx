import { useRouter } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { child, get, ref, set } from "firebase/database";
import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { auth, db } from "../lib/firebase";

export default function SignupDriverScreen() {
  const router = useRouter();

  // Form state
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Step 1: Account Data (pre-filled from signup page)
  const [namaLengkap, setNamaLengkap] = useState("");
  const [username, setUsername] = useState("");
  const [noHP, setNoHP] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Step 2: Identity
  const [selfieUrl, setSelfieUrl] = useState("");
  const [simNumber, setSimNumber] = useState("");
  const [simImageUrl, setSimImageUrl] = useState("");

  // Step 3: Vehicle
  const [vehicleName, setVehicleName] = useState("");
  const [plateNumber, setPlateNumber] = useState("");
  const [stnkImageUrl, setStnkImageUrl] = useState("");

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
      const users = snapshot.val();
      return Object.values(users).some((user: any) => user.username === username.toLowerCase());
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
    } else {
      router.back();
    }
  };

  // Submit registration
  const handleSubmit = async () => {
    try {
      setLoading(true);

      // Check username
      const usernameExists = await checkUsernameExists();
      if (usernameExists) {
        Alert.alert("Gagal", "Username sudah digunakan");
        return;
      }

      // Create auth user
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const user = userCredential.user;

      // Save to /users/{uid}
      await set(ref(db, "users/" + user.uid), {
        uid: user.uid,
        namaLengkap: namaLengkap.trim(),
        username: username.trim().toLowerCase(),
        email: email.trim(),
        noHP: noHP.trim(),
        fotoProfil: "",
        role: "driver",
        isVerified: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });

      // Save to /drivers/{uid}
      await set(ref(db, "drivers/" + user.uid), {
        uid: user.uid,
        identity: {
          selfieUrl: selfieUrl || "",
          simNumber: simNumber.trim(),
          simImageUrl: simImageUrl || "",
          isIdentityVerified: false,
          identityVerifiedAt: null,
        },
        vehicle: {
          name: vehicleName.trim(),
          plateNumber: plateNumber.trim().toUpperCase(),
          stnkImageUrl: stnkImageUrl || "",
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
          submittedAt: Date.now(),
          reviewStartedAt: null,
          approvedAt: null,
          rejectedAt: null,
          suspendedAt: null,
          verifiedBy: null,
          verifiedAt: null,
        },
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });

      // Save to /driverServices/{serviceType}/{uid}
      if (services.goobar) {
        await set(ref(db, "driverServices/goobar/" + user.uid), true);
      }
      if (services.foodper) {
        await set(ref(db, "driverServices/foodper/" + user.uid), true);
      }
      if (services.gojper) {
        await set(ref(db, "driverServices/gojper/" + user.uid), true);
      }

      // Navigate to success page
      router.replace("/signup-driver-success");
    } catch (error: any) {
      if (error.code === "auth/email-already-in-use") {
        Alert.alert("Gagal", "Email sudah digunakan");
      } else if (error.code === "auth/invalid-email") {
        Alert.alert("Gagal", "Email tidak valid");
      } else if (error.code === "auth/weak-password") {
        Alert.alert("Gagal", "Password terlalu lemah");
      } else {
        Alert.alert("Gagal", "Terjadi kesalahan saat mendaftar");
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
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : "height"}>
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
                <Text style={styles.inputIcon}>👤</Text>
                <TextInput style={styles.input} placeholder="Nama lengkap kamu" placeholderTextColor="#94A3B8" value={namaLengkap} onChangeText={setNamaLengkap} />
              </View>

              <Text style={styles.label}>USERNAME</Text>
              <View style={styles.inputWrap}>
                <Text style={styles.inputIcon}>@</Text>
                <TextInput style={styles.input} placeholder="username_kamu" placeholderTextColor="#94A3B8" value={username} onChangeText={setUsername} autoCapitalize="none" />
              </View>

              <Text style={styles.label}>NO. HANDPHONE</Text>
              <View style={styles.inputWrap}>
                <Text style={styles.inputIcon}>📱</Text>
                <TextInput style={styles.input} placeholder="08xxxxxxxxxx" placeholderTextColor="#94A3B8" value={noHP} onChangeText={setNoHP} keyboardType="phone-pad" />
              </View>

              <Text style={styles.label}>EMAIL</Text>
              <View style={styles.inputWrap}>
                <Text style={styles.inputIcon}>✉</Text>
                <TextInput style={styles.input} placeholder="nama@email.com" placeholderTextColor="#94A3B8" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
              </View>

              <Text style={styles.label}>PASSWORD</Text>
              <View style={styles.inputWrap}>
                <Text style={styles.inputIcon}>🔒</Text>
                <TextInput style={[styles.input, { paddingRight: 44 }]} placeholder="Min. 6 karakter" placeholderTextColor="#94A3B8" value={password} onChangeText={setPassword} secureTextEntry={!showPassword} />
                <Pressable style={styles.eyeBtn} onPress={() => setShowPassword((v) => !v)}>
                  <Text style={styles.eyeIcon}>{showPassword ? "🙈" : "👁"}</Text>
                </Pressable>
              </View>

              <Text style={styles.label}>KONFIRMASI PASSWORD</Text>
              <View style={styles.inputWrap}>
                <Text style={styles.inputIcon}>🔒</Text>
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
                <Text style={styles.inputIcon}>🪪</Text>
                <TextInput style={styles.input} placeholder="12 digit nomor SIM" placeholderTextColor="#94A3B8" value={simNumber} onChangeText={setSimNumber} keyboardType="number-pad" maxLength={16} />
              </View>

              <View style={styles.uploadSection}>
                <Text style={styles.label}>FOTO SELFIE</Text>
                <TouchableOpacity style={styles.uploadBtn}>
                  <Text style={styles.uploadIcon}>📷</Text>
                  <Text style={styles.uploadText}>Pilih Foto Selfie</Text>
                  <Text style={styles.uploadHint}>Format: JPG, PNG (Max 2MB)</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.uploadSection}>
                <Text style={styles.label}>FOTO SIM C</Text>
                <TouchableOpacity style={styles.uploadBtn}>
                  <Text style={styles.uploadIcon}>🪪</Text>
                  <Text style={styles.uploadText}>Pilih Foto SIM C</Text>
                  <Text style={styles.uploadHint}>Pastikan foto jelas dan tidak buram</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.infoBox}>
                <Text style={styles.infoText}>📋 Pastikan foto SIM C masih berlaku dan data terlihat jelas.</Text>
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
                <Text style={styles.inputIcon}>🚗</Text>
                <TextInput style={styles.input} placeholder="Contoh: Honda Vario 160 CBS ISS" placeholderTextColor="#94A3B8" value={vehicleName} onChangeText={setVehicleName} />
              </View>

              <Text style={styles.label}>NOMOR POLISI</Text>
              <View style={styles.inputWrap}>
                <Text style={styles.inputIcon}>🔢</Text>
                <TextInput style={styles.input} placeholder="Contoh: B 1234 ABC" placeholderTextColor="#94A3B8" value={plateNumber} onChangeText={(text) => setPlateNumber(text.toUpperCase())} autoCapitalize="characters" />
              </View>

              <View style={styles.uploadSection}>
                <Text style={styles.label}>FOTO STNK</Text>
                <TouchableOpacity style={styles.uploadBtn}>
                  <Text style={styles.uploadIcon}>📄</Text>
                  <Text style={styles.uploadText}>Pilih Foto STNK</Text>
                  <Text style={styles.uploadHint}>Pastikan foto STNK masih berlaku</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.infoBox}>
                <Text style={styles.infoText}>⚠️ Kendaraan harus sesuai dengan data di STNK.</Text>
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
            <TouchableOpacity style={styles.btnBack} onPress={handleBack} activeOpacity={0.85}>
              <Text style={styles.btnBackText}>{step === 1 ? "Batal" : "Kembali"}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btnPrimary, loading && styles.btnDisabled]}
              onPress={handleNext}
              disabled={loading}
              activeOpacity={0.85}
            >
              <Text style={styles.btnPrimaryText}>
                {loading ? "Memproses..." : step === 4 ? "Daftar Sekarang" : "Lanjut"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Sign In link */}
          <View style={styles.signinRow}>
            <Text style={styles.signinText}>Sudah punya akun? </Text>
            <TouchableOpacity onPress={() => router.push("/signin")}>
              <Text style={styles.signinLink}>Masuk di sini</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#0D0F14",
  },
  scroll: {
    flexGrow: 1,
    paddingBottom: 40,
  },

  /* Header */
  header: {
    paddingTop: 64,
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
  inputIcon: {
    fontSize: 14,
    marginRight: 8,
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
