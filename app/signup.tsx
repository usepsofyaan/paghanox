import { useRouter } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { child, get, ref, set } from "firebase/database";
import { useState } from "react";
import { ActivityIndicator, Alert, Button, TextInput, View } from "react-native";
import { auth, db } from "../lib/firebase";
export default function SignupScreen() {
  const router = useRouter();
  const [namaLengkap, setNamaLengkap] = useState("");
  const [username, setUsername] = useState("");
  const [noHP, setNoHP] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const validateForm = () => {
    if (!namaLengkap.trim()) {
      Alert.alert("Error", "Nama lengkap wajib diisi");
      return false;
    }
    if (!username.trim()) {
      Alert.alert("Error", "Username wajib diisi");
      return false;
    }
    if (!email.trim()) {
      Alert.alert("Error", "Email wajib diisi");
      return false;
    }
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(email)) {
      Alert.alert("Error", "Format email tidak valid");
      return false;
    }
    if (password.length < 6) {
      Alert.alert("Error", "Password minimal 6 karakter");
      return false;
    }
    return true;
  };
  const checkUsernameExists = async () => {
    const snapshot = await get(child(ref(db), "users"));
    if (snapshot.exists()) {
      const users = snapshot.val();
      const exists = Object.values(users).some((user: any) => user.username === username.toLowerCase());
      return exists;
    }
    return false;
  };
  const handleSignup = async () => {
    if (!validateForm()) return;
    try {
      setLoading(true);
      const usernameExists = await checkUsernameExists();
      if (usernameExists) {
        Alert.alert("Error", "Username sudah digunakan");
        setLoading(false);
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
      console.log(error);
      if (error.code === "auth/email-already-in-use") {
        Alert.alert("Error", "Email sudah digunakan");
      } else if (error.code === "auth/invalid-email") {
        Alert.alert("Error", "Email tidak valid");
      } else if (error.code === "auth/weak-password") {
        Alert.alert("Error", "Password terlalu lemah");
      } else {
        Alert.alert("Error", "Terjadi kesalahan saat mendaftar");
      }
    } finally {
      setLoading(false);
    }
  };
  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
      {" "}
      <TextInput placeholder="Nama Lengkap" value={namaLengkap} onChangeText={setNamaLengkap} style={{ borderWidth: 1, marginBottom: 10, padding: 10 }} />{" "}
      <TextInput placeholder="Username" autoCapitalize="none" value={username} onChangeText={setUsername} style={{ borderWidth: 1, marginBottom: 10, padding: 10 }} />{" "}
      <TextInput placeholder="No HP" keyboardType="phone-pad" value={noHP} onChangeText={setNoHP} style={{ borderWidth: 1, marginBottom: 10, padding: 10 }} />{" "}
      <TextInput placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} style={{ borderWidth: 1, marginBottom: 10, padding: 10 }} />{" "}
      <TextInput placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} style={{ borderWidth: 1, marginBottom: 20, padding: 10 }} />{" "}
      {loading ? <ActivityIndicator size="large" /> : <Button title="Sign Up" onPress={handleSignup} />}{" "}
    </View>
  );
}
