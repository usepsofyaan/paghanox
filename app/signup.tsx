import { useRouter } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { child, get, ref, set } from "firebase/database";
import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { auth, db } from "../lib/firebase";

export default function SignupScreen() {
  const router = useRouter();
  const [namaLengkap, setNamaLengkap] = useState("");
  const [username, setUsername] = useState("");
  const [noHP, setNoHP] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    if (!namaLengkap.trim()) {
      Alert.alert("Perhatian", "Nama lengkap wajib diisi");
      return false;
    }
    if (!username.trim()) {
      Alert.alert("Perhatian", "Username wajib diisi");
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
    return true;
  };

  const checkUsernameExists = async () => {
    const snapshot = await get(child(ref(db), "users"));
    if (snapshot.exists()) {
      const users = snapshot.val();
      return Object.values(users).some((user: any) => user.username === username.toLowerCase());
    }
    return false;
  };

  const handleSignup = async () => {
    if (!validateForm()) return;
    try {
      setLoading(true);
      const usernameExists = await checkUsernameExists();
      if (usernameExists) {
        Alert.alert("Gagal", "Username sudah digunakan");
        return;
      }
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const user = userCredential.user;
      await set(ref(db, "users/" + user.uid), {
        uid: user.uid,
        namaLengkap: namaLengkap.trim(),
        username: username.trim().toLowerCase(),
        email: email.trim(),
        noHP: noHP.trim(),
        fotoProfil: "",
        role: "user",
        isVerified: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      router.replace("/profile");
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
            <Text style={styles.heroAccent}>bersama kami</Text>
            {"\n"}sekarang.
          </Text>
          <Text style={styles.heroSub}>Buat akun Paghanox-mu dan mulai dalam hitungan menit.</Text>
        </View>

        {/* ── Card ── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Buat akun baru</Text>
          <Text style={styles.cardSub}>Isi data diri kamu di bawah ini</Text>

          {/* Step indicator */}
          <View style={styles.stepRow}>
            {["Identitas", "Kontak", "Keamanan"].map((step, i) => (
              <View key={i} style={styles.stepItem}>
                <View style={[styles.stepDot, i === 0 && styles.stepDotActive]}>
                  <Text style={[styles.stepNum, i === 0 && styles.stepNumActive]}>{i + 1}</Text>
                </View>
                <Text style={[styles.stepLabel, i === 0 && styles.stepLabelActive]}>{step}</Text>
              </View>
            ))}
          </View>

          {/* Nama Lengkap */}
          <Text style={styles.label}>NAMA LENGKAP</Text>
          <View style={styles.inputWrap}>
            <Text style={styles.inputIcon}>👤</Text>
            <TextInput style={styles.input} placeholder="Nama lengkap kamu" placeholderTextColor="#94A3B8" value={namaLengkap} onChangeText={setNamaLengkap} />
          </View>

          {/* Username */}
          <Text style={styles.label}>USERNAME</Text>
          <View style={styles.inputWrap}>
            <Text style={styles.inputIcon}>@</Text>
            <TextInput style={styles.input} placeholder="username_kamu" placeholderTextColor="#94A3B8" value={username} onChangeText={setUsername} autoCapitalize="none" />
          </View>

          {/* No HP */}
          <Text style={styles.label}>NO. HANDPHONE</Text>
          <View style={styles.inputWrap}>
            <Text style={styles.inputIcon}>📱</Text>
            <TextInput style={styles.input} placeholder="08xxxxxxxxxx" placeholderTextColor="#94A3B8" value={noHP} onChangeText={setNoHP} keyboardType="phone-pad" />
          </View>

          {/* Divider */}
          <View style={styles.sectionDivider}>
            <View style={styles.dividerLine} />
            <Text style={styles.sectionDividerText}>Akun & Keamanan</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Email */}
          <Text style={styles.label}>EMAIL</Text>
          <View style={styles.inputWrap}>
            <Text style={styles.inputIcon}>✉</Text>
            <TextInput style={styles.input} placeholder="nama@email.com" placeholderTextColor="#94A3B8" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
          </View>

          {/* Password */}
          <Text style={styles.label}>PASSWORD</Text>
          <View style={styles.inputWrap}>
            <Text style={styles.inputIcon}>🔒</Text>
            <TextInput style={[styles.input, { paddingRight: 44 }]} placeholder="Min. 6 karakter" placeholderTextColor="#94A3B8" value={password} onChangeText={setPassword} secureTextEntry={!showPassword} />
            <Pressable style={styles.eyeBtn} onPress={() => setShowPassword((v) => !v)}>
              <Text style={styles.eyeIcon}>{showPassword ? "🙈" : "👁"}</Text>
            </Pressable>
          </View>

          {/* Password strength indicator */}
          <View style={styles.strengthRow}>
            {[1, 2, 3, 4].map((i) => (
              <View key={i} style={[styles.strengthBar, password.length >= i * 3 && styles.strengthBarActive, password.length >= 12 && styles.strengthBarStrong]} />
            ))}
            <Text style={styles.strengthLabel}>{password.length === 0 ? "Kekuatan password" : password.length < 6 ? "Terlalu pendek" : password.length < 9 ? "Lemah" : password.length < 12 ? "Cukup kuat" : "Kuat"}</Text>
          </View>

          {/* Terms notice */}
          <View style={styles.termsRow}>
            <Text style={styles.termsText}>
              Dengan mendaftar, kamu menyetujui <Text style={styles.termsLink}>Syarat & Ketentuan</Text> serta <Text style={styles.termsLink}>Kebijakan Privasi</Text> Paghanox.
            </Text>
          </View>

          {/* Sign Up Button */}
          <TouchableOpacity style={[styles.btnPrimary, loading && styles.btnDisabled]} onPress={handleSignup} disabled={loading} activeOpacity={0.85}>
            <Text style={styles.btnPrimaryText}>{loading ? "Membuat akun..." : "Daftar Sekarang"}</Text>
          </TouchableOpacity>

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
  cardTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 4,
  },
  cardSub: {
    fontSize: 13,
    color: "#94A3B8",
    marginBottom: 24,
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

  /* Section divider */
  sectionDivider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 20,
    marginTop: 4,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E2E8F0",
  },
  sectionDividerText: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "500",
  },

  /* Password strength */
  strengthRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: -8,
    marginBottom: 20,
  },
  strengthBar: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#E2E8F0",
  },
  strengthBarActive: {
    backgroundColor: "#F59E0B",
  },
  strengthBarStrong: {
    backgroundColor: "#10B981",
  },
  strengthLabel: {
    fontSize: 10,
    color: "#94A3B8",
    minWidth: 72,
    textAlign: "right",
  },

  /* Terms */
  termsRow: {
    backgroundColor: "#EEF2FF",
    borderRadius: 10,
    padding: 12,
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

  /* Primary Button */
  btnPrimary: {
    backgroundColor: "#6366F1",
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: "center",
    marginBottom: 20,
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
