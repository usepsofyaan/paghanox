import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { ORDER_STATUS_COLOR, ORDER_STATUS_LABEL } from "../../constants/orderConstants";
import { OrderStatus } from "../../types/order";

interface Props {
  status: OrderStatus;
  size?: "sm" | "md";
}

export function OrderStatusBadge({ status, size = "md" }: Props) {
  const colors = ORDER_STATUS_COLOR[status];
  const label = ORDER_STATUS_LABEL[status];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
        },
        size === "sm" && styles.badgeSm,
      ]}
    >
      <Text style={[styles.text, { color: colors.text }, size === "sm" && styles.textSm]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  badgeSm: {
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
  },
  textSm: {
    fontSize: 11,
  },
});
