import { useRouter } from "expo-router";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useState } from "react";
import { Button, TextInput, View } from "react-native";
import { auth } from "../lib/firebase";

export default function SigninScreen() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const router = useRouter();

  const handleSignin = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.replace("/profile");
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
      <TextInput placeholder="Email" value={email} onChangeText={(text: string) => setEmail(text)} style={{ borderWidth: 1, marginBottom: 10, padding: 10 }} />

      <TextInput placeholder="Password" secureTextEntry value={password} onChangeText={(text: string) => setPassword(text)} style={{ borderWidth: 1, marginBottom: 10, padding: 10 }} />

      <Button title="Sign In" onPress={handleSignin} />
    </View>
  );
}
