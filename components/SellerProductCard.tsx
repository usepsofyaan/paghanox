import { Ionicons } from "@expo/vector-icons";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function SellerProductCard({ item, onEdit, onDelete }: any) {
  return (
    <View style={styles.card}>
      <Image
        source={{
          uri: item.image || "https://i.imgur.com/8Km9tLL.jpg",
        }}
        style={styles.image}
      />

      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.price}>Rp {item.price}</Text>
        <Text style={styles.stock}>Stock: {item.stock}</Text>

        <View style={styles.row}>
          <TouchableOpacity style={styles.editBtn} onPress={onEdit}>
            <Ionicons name="create-outline" size={18} color="white" />
            <Text style={styles.txt}>Edit</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.delBtn} onPress={onDelete}>
            <Ionicons name="trash-outline" size={18} color="white" />
            <Text style={styles.txt}>Hapus</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "white",
    padding: 12,
    borderRadius: 14,
    marginBottom: 12,
    elevation: 2,
  },
  image: {
    width: 70,
    height: 70,
    borderRadius: 12,
    marginRight: 12,
  },
  name: {
    fontWeight: "600",
    fontSize: 16,
  },
  price: {
    marginTop: 4,
    color: "#2563eb",
    fontWeight: "700",
  },
  stock: {
    marginTop: 2,
    color: "#6b7280",
  },
  row: {
    flexDirection: "row",
    marginTop: 10,
  },
  editBtn: {
    flexDirection: "row",
    backgroundColor: "#10b981",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 8,
    alignItems: "center",
  },
  delBtn: {
    flexDirection: "row",
    backgroundColor: "#ef4444",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: "center",
  },
  txt: {
    color: "white",
    marginLeft: 4,
    fontWeight: "600",
  },
});
