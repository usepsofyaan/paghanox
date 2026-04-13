import { useForgotPassword } from "@/hooks/useForgotPassword";
import { FirebaseRecaptchaVerifierModal } from "expo-firebase-recaptcha";
import React, { useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";
import { firebaseConfig } from "../../lib/firebase";
import type { RootState } from "../../redux";

export default function ForgotPasswordScreen() {
  const [phone, setPhone] = useState("");
  const { sendOtp, recaptchaVerifier } = useForgotPassword();
  const { isResettingPassword, resetError } = useSelector((state: RootState) => state.auth);

  const handleSendOtp = async () => {
    if (!phone || phone.length < 9) {
      Alert.alert("Peringatan", "Masukkan nomor telepon yang valid");
      return;
    }
    await sendOtp(phone);
  };

  return (
    <View style={styles.container}>
      <FirebaseRecaptchaVerifierModal ref={recaptchaVerifier} firebaseConfig={firebaseConfig} attemptInvisibleVerification={true} />

      <Text style={styles.title}>Lupa Password</Text>
      <Text style={styles.subtitle}>Masukkan nomor HP yang terdaftar. Kami akan kirim kode OTP.</Text>

      <TextInput style={styles.input} placeholder="Contoh: 081234567890" keyboardType="phone-pad" value={phone} onChangeText={setPhone} maxLength={15} />

      {resetError && <Text style={styles.errorText}>{resetError}</Text>}

      <TouchableOpacity style={[styles.button, isResettingPassword && styles.buttonDisabled]} onPress={handleSendOtp} disabled={isResettingPassword}>
        {isResettingPassword ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Kirim Kode OTP</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: "center", backgroundColor: "#fff" },
  title: { fontSize: 24, fontWeight: "700", color: "#1a1a1a", marginBottom: 8 },
  subtitle: { fontSize: 14, color: "#666", marginBottom: 32, lineHeight: 22 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    marginBottom: 12,
  },
  button: {
    backgroundColor: "#4F46E5",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  errorText: { color: "#E24B4A", fontSize: 13, marginBottom: 8 },
});
