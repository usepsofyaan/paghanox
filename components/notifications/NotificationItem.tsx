import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Notification, NotificationType } from "@/types/notification";
import { formatRelativeTime } from "@/utils/format";

interface NotificationItemProps {
  notification: Notification;
  onPress: (notification: Notification) => void;
  onMarkAsRead?: (notificationId: string) => void;
}

const getNotificationIcon = (type: NotificationType): keyof typeof Ionicons.glyphMap => {
  switch (type) {
    case "order":
      return "cart-outline";
    case "promo":
      return "pricetag-outline";
    case "chat":
      return "chatbubble-outline";
    case "system":
    default:
      return "information-circle-outline";
  }
};

const getNotificationColor = (type: NotificationType): string => {
  switch (type) {
    case "order":
      return "#6366F1"; // Indigo
    case "promo":
      return "#10B981"; // Emerald
    case "chat":
      return "#3B82F6"; // Blue
    case "system":
    default:
      return "#6B7280"; // Gray
  }
};

export const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onPress,
  onMarkAsRead,
}) => {
  const isUnread = notification.status === "unread";
  const icon = getNotificationIcon(notification.type);
  const color = getNotificationColor(notification.type);

  const handlePress = () => {
    if (isUnread && onMarkAsRead) {
      onMarkAsRead(notification.id);
    }
    onPress(notification);
  };

  return (
    <TouchableOpacity
      style={[styles.card, isUnread && styles.cardUnread]}
      onPress={handlePress}
      activeOpacity={0.75}
    >
      <View style={[styles.iconContainer, { backgroundColor: `${color}15` }]}>
        <Ionicons name={icon} size={22} color={color} />
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, isUnread && styles.titleUnread]} numberOfLines={1}>
            {notification.title}
          </Text>
          <Text style={styles.time}>{formatRelativeTime(notification.createdAt)}</Text>
        </View>

        <Text style={styles.message} numberOfLines={2}>
          {notification.message}
        </Text>

        {isUnread && (
          <View style={styles.unreadIndicator}>
            <View style={styles.unreadDot} />
            <Text style={styles.unreadText}>Baru</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardUnread: {
    backgroundColor: "#F0F4FF",
    borderLeftWidth: 3,
    borderLeftColor: "#6366F1",
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  title: {
    fontSize: 14,
    fontWeight: "500",
    color: "#1F2937",
    flex: 1,
    marginRight: 8,
  },
  titleUnread: {
    fontWeight: "700",
  },
  time: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  message: {
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 18,
  },
  unreadIndicator: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  unreadDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#6366F1",
    marginRight: 4,
  },
  unreadText: {
    fontSize: 11,
    color: "#6366F1",
    fontWeight: "600",
  },
});

export default NotificationItem;
