import { useForgotPassword } from "@/hooks/useForgotPassword";
import React, { useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";
import type { RootState } from "../../redux";

export default function NewPasswordScreen() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPass, setShowPass] = useState(false);

  const { updatePassword } = useForgotPassword();
  const { isResettingPassword, resetError } = useSelector((state: RootState) => state.auth);

  const handleUpdate = async () => {
    if (password.length < 8) {
      Alert.alert("Peringatan", "Password minimal 8 karakter");
      return;
    }
    if (password !== confirm) {
      Alert.alert("Peringatan", "Konfirmasi password tidak cocok");
      return;
    }
    await updatePassword(password);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Password Baru</Text>
      <Text style={styles.subtitle}>Buat password yang kuat dan mudah diingat.</Text>

      <TextInput style={styles.input} placeholder="Password baru (min. 8 karakter)" secureTextEntry={!showPass} value={password} onChangeText={setPassword} />
      <TextInput style={styles.input} placeholder="Konfirmasi password" secureTextEntry={!showPass} value={confirm} onChangeText={setConfirm} />

      <TouchableOpacity onPress={() => setShowPass(!showPass)}>
        <Text style={styles.togglePass}>{showPass ? "Sembunyikan" : "Tampilkan"} password</Text>
      </TouchableOpacity>

      {resetError && <Text style={styles.errorText}>{resetError}</Text>}

      <TouchableOpacity style={[styles.button, isResettingPassword && styles.buttonDisabled]} onPress={handleUpdate} disabled={isResettingPassword}>
        {isResettingPassword ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Simpan Password</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: "center", backgroundColor: "#fff" },
  title: { fontSize: 24, fontWeight: "700", color: "#1a1a1a", marginBottom: 8 },
  subtitle: { fontSize: 14, color: "#666", marginBottom: 32 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    marginBottom: 12,
  },
  togglePass: { color: "#4F46E5", fontSize: 13, marginBottom: 20 },
  button: {
    backgroundColor: "#4F46E5",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  errorText: { color: "#E24B4A", fontSize: 13, marginBottom: 12 },
});
