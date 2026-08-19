import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface NotificationBellProps {
  unreadCount: number;
  onPress: () => void;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({
  unreadCount,
  onPress,
}) => {
  const hasUnread = unreadCount > 0;

  return (
    <TouchableOpacity style={styles.actionBtn} onPress={onPress} activeOpacity={0.7}>
      <Ionicons name="notifications-outline" size={22} color="#1A1A2E" />
      {hasUnread && (
        <View style={styles.badgeContainer}>
          {unreadCount > 99 ? (
            <Text style={styles.badgeText}>99+</Text>
          ) : (
            <View style={styles.badge}>
              <Text style={styles.badgeCount}>{unreadCount}</Text>
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  actionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  badgeContainer: {
    position: "absolute",
    top: 4,
    right: 4,
  },
  badge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#EF4444",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: "white",
  },
  badgeCount: {
    color: "white",
    fontSize: 10,
    fontWeight: "700",
  },
  badgeText: {
    color: "white",
    fontSize: 8,
    fontWeight: "700",
  },
});

export default NotificationBell;
