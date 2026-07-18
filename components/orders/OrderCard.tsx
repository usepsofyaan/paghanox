import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Order } from "../../types/order";
import { formatCurrency, formatRelativeTime } from "../../utils/format";
import { OrderStatusBadge } from "./OrderStatusBadge";

interface Props {
  order: Order;
  onPress: (order: Order) => void;
}

export function OrderCard({ order, onPress }: Props) {
  const firstProduct = order.products[0];
  const extraCount = order.products.length - 1;

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(order)} activeOpacity={0.75}>
      {/* Header: order number + time */}
      <View style={styles.header}>
        <Text style={styles.orderNumber}>#{order.orderNumber}</Text>
        <Text style={styles.time}>{formatRelativeTime(order.createdAt)}</Text>
      </View>

      {/* Buyer */}
      <Text style={styles.buyerName}>{order.buyer.name}</Text>

      {/* Product preview */}
      <View style={styles.productRow}>
        <Image source={{ uri: firstProduct.imageUrl }} style={styles.productImage} />
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={1}>
            {firstProduct.name}
          </Text>
          {firstProduct.variant && <Text style={styles.variant}>{firstProduct.variant}</Text>}
          <Text style={styles.qty}>x{firstProduct.quantity}</Text>
        </View>
        {extraCount > 0 && (
          <View style={styles.extraBadge}>
            <Text style={styles.extraText}>+{extraCount} item</Text>
          </View>
        )}
      </View>

      {/* Footer: total + status */}
      <View style={styles.footer}>
        <Text style={styles.total}>{formatCurrency(order.total)}</Text>
        <OrderStatusBadge status={order.status} size="sm" />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  orderNumber: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "500",
  },
  time: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  buyerName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 10,
  },
  productRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 10,
  },
  productImage: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: "#F3F4F6",
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1F2937",
  },
  variant: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 1,
  },
  qty: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 2,
  },
  extraBadge: {
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  extraText: {
    fontSize: 11,
    color: "#6B7280",
    fontWeight: "500",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  total: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
  },
});
