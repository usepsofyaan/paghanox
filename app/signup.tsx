import { useRouter } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { useState } from "react";
import { Button, TextInput, View } from "react-native";
import { auth } from "../lib/firebase";

export default function SignupScreen() {
  const router = useRouter();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const handleSignup = async () => {
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      router.replace("/profile");
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
      <TextInput placeholder="Email" value={email} onChangeText={(text: string) => setEmail(text)} style={{ borderWidth: 1, marginBottom: 10, padding: 10 }} />

      <TextInput placeholder="Password" secureTextEntry value={password} onChangeText={(text: string) => setPassword(text)} style={{ borderWidth: 1, marginBottom: 10, padding: 10 }} />

      <Button title="Sign Up" onPress={handleSignup} />
    </View>
  );
}
