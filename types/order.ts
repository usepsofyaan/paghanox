export type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "rejected" | "cancelled";

export interface OrderProduct {
  id: string;
  name: string;
  imageUrl: string;
  price: number;
  quantity: number;
  variant?: string; // e.g., "Merah - XL"
}

export interface OrderBuyer {
  id: string;
  name: string;
  phone: string;
  avatarUrl?: string;
}

export interface OrderAddress {
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  province: string;
  postalCode: string;
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  buyer: OrderBuyer;
  products: OrderProduct[];
  shippingAddress: OrderAddress;
  paymentMethod: string;
  subtotal: number;
  shippingCost: number;
  total: number;
  createdAt: string; // ISO string
  updatedAt: string;
  estimatedShipping?: string; // ISO string, set when confirmed
  rejectionReason?: string;
  note?: string; // buyer's note
}

export type OrderFilterStatus = "all" | OrderStatus;
