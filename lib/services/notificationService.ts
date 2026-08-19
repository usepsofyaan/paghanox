import { ref, onValue, off, update, set, push, DataSnapshot } from "firebase/database";
import { db } from "../firebase";
import { Notification, NotificationPayload } from "../../types/notification";

/**
 * Get Firebase reference to user's notifications node
 */
export const getNotificationsRef = (userId: string) => {
  return ref(db, `notifications/${userId}`);
};

/**
 * Subscribe to real-time notifications
 * @param userId - User ID
 * @param callback - Called with array of notifications whenever data changes
 * @returns unsubscribe function
 */
export const subscribeToNotifications = (
  userId: string,
  callback: (notifications: Notification[]) => void
): (() => void) => {
  const notificationsRef = getNotificationsRef(userId);

  const handleData = (snapshot: DataSnapshot) => {
    const data = snapshot.val();
    if (!data) {
      callback([]);
      return;
    }

    const notifications: Notification[] = Object.entries(data)
      .map(([id, value]) => ({
        id,
        ...(value as Omit<Notification, "id">),
      }))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    callback(notifications);
  };

  onValue(notificationsRef, handleData);

  // Return unsubscribe function
  return () => {
    off(notificationsRef);
  };
};

/**
 * Mark a single notification as read
 */
export const markNotificationAsRead = async (
  userId: string,
  notificationId: string
): Promise<void> => {
  const notificationRef = ref(db, `notifications/${userId}/${notificationId}`);

  await update(notificationRef, {
    status: "read",
    readAt: new Date().toISOString(),
  });
};

/**
 * Mark all notifications as read
 */
export const markAllNotificationsAsRead = async (
  userId: string,
  notificationIds: string[]
): Promise<void> => {
  const updates: Record<string, unknown> = {};
  const now = new Date().toISOString();

  for (const id of notificationIds) {
    updates[`notifications/${userId}/${id}/status`] = "read";
    updates[`notifications/${userId}/${id}/readAt`] = now;
  }

  await update(ref(db), updates);
};

/**
 * Add a new notification (for creating notifications programmatically)
 */
export const addNotification = async (
  userId: string,
  payload: NotificationPayload
): Promise<string> => {
  const notificationsRef = getNotificationsRef(userId);

  // Create a new notification with auto-generated ID
  const notificationData = {
    ...payload,
    status: "unread",
    createdAt: new Date().toISOString(),
  };

  // Push to Firebase and get the key
  const newRef = push(notificationsRef);
  await set(newRef, notificationData);

  return newRef.key!;
};

/**
 * Delete a notification
 */
export const deleteNotification = async (
  userId: string,
  notificationId: string
): Promise<void> => {
  const notificationRef = ref(db, `notifications/${userId}/${notificationId}`);
  await set(notificationRef, null);
};

/**
 * Clear all notifications for a user
 */
export const clearAllNotifications = async (userId: string): Promise<void> => {
  const notificationsRef = getNotificationsRef(userId);
  await set(notificationsRef, null);
};

