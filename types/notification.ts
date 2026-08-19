export type NotificationType = "order" | "promo" | "system" | "chat";

export type NotificationStatus = "unread" | "read";

export interface NotificationData {
  orderId?: string;
  productId?: string;
  menuId?: string;
  userId?: string;
  [key: string]: string | undefined;
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: NotificationData;
  status: NotificationStatus;
  createdAt: string; // ISO string
  readAt?: string; // ISO string
}

export interface NotificationPayload {
  type: NotificationType;
  title: string;
  message: string;
  data?: NotificationData;
}
