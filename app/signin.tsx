import { useRouter } from "expo-router";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useEffect, useState } from "react";
import { Alert, Dimensions, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { auth } from "../lib/firebase";
import { useAppSelector } from "@/hooks/redux";

const { width } = Dimensions.get("window");

export default function SigninScreen() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const router = useRouter();
  const { user } = useAppSelector((state) => state.auth);

  // Handle redirect berdasarkan role setelah login berhasil
  useEffect(() => {
    if (isSignedIn && user) {
      if (user.role === "driver") {
        router.replace("/(driver)");
      } else if (user.role === "seller") {
        if (user.businessType === "service") {
          router.replace("/jasa-provider");
        } else if (user.businessType === "product") {
          router.replace("/seller/dashboard");
        } else {
          router.replace("/seller/sell");
        }
      } else if (user.role === "jasa") {
        router.replace("/jasa-provider");
      } else {
        router.replace("/(tabs)/index");
      }
      setIsSignedIn(false); // Reset flag
    }
  }, [isSignedIn, user]);

  const handleSignin = async () => {
    if (!email || !password) {
      Alert.alert("Perhatian", "Email dan password wajib diisi.");
      return;
    }
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setIsSignedIn(true); // Trigger redirect via useEffect
    } catch (error: any) {
      Alert.alert("Gagal Masuk", "Username atau password salah.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* ── Header / Brand ── */}
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <View style={styles.logoMark}>
              <Text style={styles.logoMarkText}>Px</Text>
            </View>
            <Text style={styles.logoName}>Paghanox</Text>
          </View>
          <Text style={styles.heroTitle}>
            Kelola semua{"\n"}
            <Text style={styles.heroAccent}>dalam satu</Text>
            {"\n"}platform.
          </Text>
          <Text style={styles.heroSub}>Masuk dan mulai perjalananmu bersama Paghanox.</Text>
        </View>

        {/* ── Card ── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Selamat datang</Text>
          <Text style={styles.cardSub}>Masuk ke akun Paghanox kamu</Text>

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
            <TextInput style={[styles.input, { paddingRight: 44 }]} placeholder="••••••••" placeholderTextColor="#94A3B8" value={password} onChangeText={setPassword} secureTextEntry={!showPassword} />
            <Pressable style={styles.eyeBtn} onPress={() => setShowPassword((prev) => !prev)}>
              <Text style={styles.eyeIcon}>{showPassword ? "🙈" : "👁"}</Text>
            </Pressable>
          </View>

          <TouchableOpacity style={styles.forgotRow}>
            <Text style={styles.forgotText}>Lupa password?</Text>
          </TouchableOpacity>

          {/* Sign In Button */}
          <TouchableOpacity style={[styles.btnPrimary, loading && styles.btnDisabled]} onPress={handleSignin} disabled={loading} activeOpacity={0.85}>
            <Text style={styles.btnPrimaryText}>{loading ? "Memproses..." : "Masuk"}</Text>
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>atau</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Google Button */}
          <TouchableOpacity style={styles.btnGoogle} activeOpacity={0.85}>
            <Text style={styles.googleG}>G</Text>
            <Text style={styles.btnGoogleText}>Lanjutkan dengan Google</Text>
          </TouchableOpacity>

          {/* Sign Up link */}
          <View style={styles.signupRow}>
            <Text style={styles.signupText}>Belum punya akun? </Text>
            <TouchableOpacity onPress={() => router.push("/signup")}>
              <Text style={styles.signupLink}>Daftar sekarang</Text>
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
    paddingBottom: 32,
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
    marginBottom: 28,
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
    color: "#94A3B8",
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
  forgotRow: {
    alignSelf: "flex-end",
    marginTop: -6,
    marginBottom: 20,
  },
  forgotText: {
    fontSize: 12,
    color: "#6366F1",
    fontWeight: "500",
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

  /* Divider */
  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E2E8F0",
  },
  dividerText: {
    fontSize: 11,
    color: "#CBD5E1",
  },

  /* Google Button */
  btnGoogle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    paddingVertical: 13,
    marginBottom: 24,
  },
  googleG: {
    fontSize: 15,
    fontWeight: "700",
    color: "#4285F4",
  },
  btnGoogleText: {
    fontSize: 13,
    color: "#475569",
    fontWeight: "500",
  },

  /* Sign Up */
  signupRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  signupText: {
    fontSize: 12,
    color: "#94A3B8",
  },
  signupLink: {
    fontSize: 12,
    color: "#6366F1",
    fontWeight: "600",
  },
});
