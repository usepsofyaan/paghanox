import { useEffect, useCallback, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/index";
import {
  setNotifications,
  markAsRead,
  markAllAsRead,
  clearNotifications,
  setLoading,
  setError,
  selectNotifications,
  selectUnreadCount,
  selectUnreadNotifications,
  selectNotificationsLoading,
} from "@/redux/slices/notificationSlice";
import {
  subscribeToNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  clearAllNotifications,
} from "@/lib/services/notificationService";
import { Notification } from "@/types/notification";

/**
 * Custom hook untuk mengelola notifications
 * Menyediakan interface untuk real-time notification updates
 */
export const useNotifications = () => {
  const dispatch = useDispatch();
  const notifications = useSelector(selectNotifications);
  const unreadCount = useSelector(selectUnreadCount);
  const unreadNotifications = useSelector(selectUnreadNotifications);
  const loading = useSelector(selectNotificationsLoading);
  const userId = useSelector((state: RootState) => state.auth.user?.uid);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  // Subscribe to real-time notifications
  useEffect(() => {
    if (!userId) {
      dispatch(setNotifications([]));
      return;
    }

    dispatch(setLoading(true));

    const unsubscribe = subscribeToNotifications(userId, (data) => {
      dispatch(setNotifications(data));
    });

    unsubscribeRef.current = unsubscribe;

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [userId, dispatch]);

  // Mark single notification as read (both local and Firebase)
  const handleMarkAsRead = useCallback(
    async (notificationId: string) => {
      if (!userId) return;

      // Update local state immediately
      dispatch(markAsRead(notificationId));

      // Sync with Firebase
      try {
        await markNotificationAsRead(userId, notificationId);
      } catch (error) {
        console.error("Failed to mark notification as read:", error);
      }
    },
    [userId, dispatch]
  );

  // Mark all notifications as read (both local and Firebase)
  const handleMarkAllAsRead = useCallback(async () => {
    if (!userId) return;

    const unreadIds = notifications
      .filter((n) => n.status === "unread")
      .map((n) => n.id);

    if (unreadIds.length === 0) return;

    // Update local state immediately
    dispatch(markAllAsRead());

    // Sync with Firebase
    try {
      await markAllNotificationsAsRead(userId, unreadIds);
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  }, [userId, notifications, dispatch]);

  // Clear all notifications (both local and Firebase)
  const handleClearAll = useCallback(async () => {
    if (!userId) return;

    dispatch(clearNotifications());

    try {
      await clearAllNotifications(userId);
    } catch (error) {
      console.error("Failed to clear notifications:", error);
    }
  }, [userId, dispatch]);

  // Get notification by ID
  const getNotificationById = useCallback(
    (notificationId: string): Notification | undefined => {
      return notifications.find((n) => n.id === notificationId);
    },
    [notifications]
  );

  // Filter notifications by type
  const getNotificationsByType = useCallback(
    (type: string): Notification[] => {
      return notifications.filter((n) => n.type === type);
    },
    [notifications]
  );

  return {
    notifications,
    unreadCount,
    unreadNotifications,
    loading,
    markAsRead: handleMarkAsRead,
    markAllAsRead: handleMarkAllAsRead,
    clearAll: handleClearAll,
    getNotificationById,
    getNotificationsByType,
    hasUnread: unreadCount > 0,
  };
};
