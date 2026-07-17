import { MaterialIcons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface CartSummaryProps {
  totalPrice: number;
  totalItems: number;
  onCheckout?: () => void;
  onContinueShopping?: () => void;
  isLoading?: boolean;
}

/**
 * Ringkasan cart dengan total harga dan tombol checkout
 */
export function CartSummary({ totalPrice, totalItems, onCheckout, onContinueShopping, isLoading = false }: CartSummaryProps) {
  return (
    <View style={styles.container}>
      {/* Divider */}
      <View style={styles.divider} />

      {/* Summary Details */}
      <View style={styles.summaryContainer}>
        <View style={styles.row}>
          <Text style={styles.label}>Subtotal</Text>
          <Text style={styles.value}>Rp {totalPrice.toLocaleString("id-ID")}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Pajak & Biaya</Text>
          <Text style={styles.value}>Rp 0</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.row}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>Rp {totalPrice.toLocaleString("id-ID")}</Text>
        </View>

        <Text style={styles.itemCount}>
          {totalItems} {totalItems === 1 ? "item" : "items"}
        </Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.buttonsContainer}>
        <TouchableOpacity style={[styles.button, styles.checkoutBtn]} onPress={onCheckout} disabled={isLoading} activeOpacity={0.8}>
          {isLoading ? (
            <Text style={styles.checkoutBtnText}>Memproses...</Text>
          ) : (
            <>
              <MaterialIcons name="check-circle" size={18} color="#fff" />
              <Text style={styles.checkoutBtnText}>Checkout</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.continueBtn]} onPress={onContinueShopping} activeOpacity={0.8}>
          <Text style={styles.continueBtnText}>Lanjut Belanja</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#16161F",
    borderTopWidth: 1,
    borderTopColor: "#252535",
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  divider: {
    height: 1,
    backgroundColor: "#252535",
    marginVertical: 12,
  },
  summaryContainer: {
    marginBottom: 16,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  label: {
    fontSize: 13,
    color: "#8b92a9",
  },
  value: {
    fontSize: 13,
    fontWeight: "500",
    color: "#F0F0FF",
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: "#F0F0FF",
  },
  totalValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#6366F1",
  },
  itemCount: {
    fontSize: 11,
    color: "#6B6B7E",
    marginTop: 8,
  },
  buttonsContainer: {
    gap: 8,
    paddingBottom: 20,
  },
  button: {
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  checkoutBtn: {
    backgroundColor: "#6366F1",
  },
  checkoutBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  continueBtn: {
    backgroundColor: "#1a1d2b",
    borderWidth: 1,
    borderColor: "#252535",
  },
  continueBtnText: {
    color: "#F0F0FF",
    fontSize: 14,
    fontWeight: "600",
  },
});
