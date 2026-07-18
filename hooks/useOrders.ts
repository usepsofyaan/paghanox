import { useCallback, useMemo, useState } from "react";
import { MOCK_ORDERS } from "../constants/mockOrders";
import { Order, OrderFilterStatus, OrderStatus } from "../types/order";

interface ConfirmOrderParams {
  orderId: string;
  estimatedShipping: string; // ISO string
}

interface RejectOrderParams {
  orderId: string;
  reason: string;
}

interface UseOrdersReturn {
  orders: Order[];
  filteredOrders: Order[];
  activeFilter: OrderFilterStatus;
  isLoading: boolean;
  selectedOrder: Order | null;
  pendingCount: number;
  setActiveFilter: (filter: OrderFilterStatus) => void;
  selectOrder: (order: Order | null) => void;
  confirmOrder: (params: ConfirmOrderParams) => Promise<void>;
  rejectOrder: (params: RejectOrderParams) => Promise<void>;
  refreshOrders: () => Promise<void>;
}

export function useOrders(): UseOrdersReturn {
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const [activeFilter, setActiveFilter] = useState<OrderFilterStatus>("all");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filteredOrders = useMemo(() => {
    if (activeFilter === "all") return orders;
    return orders.filter((o) => o.status === activeFilter);
  }, [orders, activeFilter]);

  const pendingCount = useMemo(() => orders.filter((o) => o.status === "pending").length, [orders]);

  const selectOrder = useCallback((order: Order | null) => {
    setSelectedOrder(order);
  }, []);

  const confirmOrder = useCallback(async ({ orderId, estimatedShipping }: ConfirmOrderParams) => {
    setIsLoading(true);
    try {
      // TODO: Replace with real API call
      // await api.post(`/seller/orders/${orderId}/confirm`, { estimatedShipping });
      await new Promise((resolve) => setTimeout(resolve, 800)); // simulate network

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: "confirmed" as OrderStatus,
                estimatedShipping,
                updatedAt: new Date().toISOString(),
              }
            : o,
        ),
      );

      // Update selectedOrder jika sedang dibuka
      setSelectedOrder((prev) =>
        prev?.id === orderId
          ? {
              ...prev,
              status: "confirmed",
              estimatedShipping,
              updatedAt: new Date().toISOString(),
            }
          : prev,
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const rejectOrder = useCallback(async ({ orderId, reason }: RejectOrderParams) => {
    setIsLoading(true);
    try {
      // TODO: Replace with real API call
      // await api.post(`/seller/orders/${orderId}/reject`, { reason });
      await new Promise((resolve) => setTimeout(resolve, 800));

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: "rejected" as OrderStatus,
                rejectionReason: reason,
                updatedAt: new Date().toISOString(),
              }
            : o,
        ),
      );

      setSelectedOrder((prev) =>
        prev?.id === orderId
          ? {
              ...prev,
              status: "rejected",
              rejectionReason: reason,
              updatedAt: new Date().toISOString(),
            }
          : prev,
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      // TODO: Replace with real API call
      // const data = await api.get('/seller/orders');
      // setOrders(data);
      await new Promise((resolve) => setTimeout(resolve, 600));
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    orders,
    filteredOrders,
    activeFilter,
    isLoading,
    selectedOrder,
    pendingCount,
    setActiveFilter,
    selectOrder,
    confirmOrder,
    rejectOrder,
    refreshOrders,
  };
}
