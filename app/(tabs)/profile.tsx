import { useRouter } from "expo-router";
import { signOut } from "firebase/auth";
import { get, getDatabase, ref } from "firebase/database";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";
import { auth } from "../../lib/firebase";
import { RootState } from "../../redux/index";

export default function ProfileScreen() {
  const router = useRouter();

  // ambil user dari redux
  const user = useSelector((state: RootState) => state.auth.user);

  const handleMulaiJualan = async () => {
    const user = auth.currentUser;

    if (!user) {
      Alert.alert("Error", "User tidak ditemukan");
      return;
    }

    try {
      const db = getDatabase();
      const snapshot = await get(ref(db, "users/" + user.uid));

      if (snapshot.exists()) {
        const data = snapshot.val();

        if (data.role === "seller" || data.role === "jasa") {
          router.push("/seller/dashboard");
        } else {
          router.push("/seller/sell");
        }
      } else {
        router.push("/seller/sell");
      }
    } catch (error) {
      Alert.alert("Error", "Gagal mengambil data user");
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>👤</Text>
        </View>

        {user ? (
          <>
            <Text style={styles.title}>Akun Anda</Text>
            <Text style={styles.title}>{user.namaLengkap ?? "Pengguna"}</Text>
            <Text style={styles.email}>{user.email}</Text>

            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
              <Text style={styles.btnText}>Logout</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.sellBtn} onPress={handleMulaiJualan}>
              <Text style={styles.btnText}>Mulai Jualan</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.title}>Anda belum login</Text>

            <TouchableOpacity style={styles.signinBtn} onPress={() => router.push("/signin")}>
              <Text style={styles.btnText}>Sign In</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.signupBtn} onPress={() => router.push("/signup")}>
              <Text style={styles.btnText}>Sign Up</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F6F8",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  card: {
    width: "100%",
    backgroundColor: "white",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },

  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },

  avatarText: {
    fontSize: 32,
  },

  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },

  email: {
    fontSize: 16,
    color: "#555",
    marginBottom: 20,
  },

  signinBtn: {
    backgroundColor: "#2563EB",
    width: "100%",
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: "center",
  },

  signupBtn: {
    backgroundColor: "#10B981",
    width: "100%",
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: "center",
  },

  logoutBtn: {
    backgroundColor: "#EF4444",
    width: "100%",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },

  sellBtn: {
    backgroundColor: "#10B981",
    width: "100%",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },

  btnText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
});
