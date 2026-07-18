import { OrderFilterStatus, OrderStatus } from "../types/order";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Menunggu Konfirmasi",
  confirmed: "Dikonfirmasi",
  processing: "Diproses",
  shipped: "Dikirim",
  delivered: "Selesai",
  rejected: "Ditolak",
  cancelled: "Dibatalkan",
};

export const ORDER_STATUS_COLOR: Record<OrderStatus, { bg: string; text: string; border: string }> = {
  pending: { bg: "#FFF8E1", text: "#F59E0B", border: "#FDE68A" },
  confirmed: { bg: "#E8F5E9", text: "#22C55E", border: "#BBF7D0" },
  processing: { bg: "#E3F2FD", text: "#3B82F6", border: "#BFDBFE" },
  shipped: { bg: "#EDE9FE", text: "#8B5CF6", border: "#DDD6FE" },
  delivered: { bg: "#E8F5E9", text: "#16A34A", border: "#BBF7D0" },
  rejected: { bg: "#FEF2F2", text: "#EF4444", border: "#FECACA" },
  cancelled: { bg: "#F3F4F6", text: "#6B7280", border: "#E5E7EB" },
};

export const FILTER_TABS: { key: OrderFilterStatus; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "pending", label: "Baru" },
  { key: "confirmed", label: "Dikonfirmasi" },
  { key: "processing", label: "Diproses" },
  { key: "shipped", label: "Dikirim" },
  { key: "delivered", label: "Selesai" },
  { key: "rejected", label: "Ditolak" },
];

export const REJECTION_REASONS = ["Stok habis", "Produk sudah tidak tersedia", "Alamat tidak dapat dijangkau", "Pembayaran bermasalah", "Lainnya"];
