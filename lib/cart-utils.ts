/**
 * Cart Utilities
 * Helper functions untuk cart operations
 */

import { CartItem } from "@/redux/slices/cartSlices";

/**
 * Format currency to Indonesian Rupiah
 * @param amount - Jumlah uang
 * @returns String format Rp
 */
export const formatCurrency = (amount: number): string => {
  return `Rp ${amount.toLocaleString("id-ID")}`;
};

/**
 * Calculate discount percentage
 * @param originalPrice - Harga original
 * @param discountedPrice - Harga setelah diskon
 * @returns Persentase diskon
 */
export const calculateDiscount = (originalPrice: number, discountedPrice: number): number => {
  if (originalPrice === 0) return 0;
  return Math.round(((originalPrice - discountedPrice) / originalPrice) * 100);
};

/**
 * Calculate cart summary
 * @param items - Array of cart items
 * @returns Summary object dengan total, subtotal, dll
 */
export const calculateCartSummary = (items: CartItem[]) => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Bisa ditambah kalkulasi tax, shipping, dll
  const tax = 0;
  const shipping = 0;

  return {
    subtotal,
    tax,
    shipping,
    total: subtotal + tax + shipping,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    uniqueItems: items.length,
  };
};

/**
 * Validate cart item
 * @param item - CartItem to validate
 * @returns Boolean true jika valid
 */
export const isValidCartItem = (item: CartItem): boolean => {
  return item.id && item.name && item.price >= 0 && item.quantity > 0 && item.location;
};

/**
 * Create cart item dari explore item
 * @param exploreItem - Item dari explore screen
 * @returns CartItem
 */
export const createCartItemFromExplore = (exploreItem: any): CartItem => {
  return {
    id: exploreItem.id || `${exploreItem.name}-${Date.now()}`,
    name: exploreItem.name,
    price: exploreItem.price ?? 0,
    image: exploreItem.image,
    quantity: 1,
    location: exploreItem.location,
    rating: exploreItem.rating ?? "4.8",
  };
};

/**
 * Sort cart items by different criteria
 * @param items - Array of cart items
 * @param sortBy - 'name', 'price', 'quantity'
 * @param order - 'asc' atau 'desc'
 * @returns Sorted array
 */
export const sortCartItems = (items: CartItem[], sortBy: "name" | "price" | "quantity" = "name", order: "asc" | "desc" = "asc"): CartItem[] => {
  const sorted = [...items].sort((a, b) => {
    let compareValue = 0;

    switch (sortBy) {
      case "price":
        compareValue = a.price - b.price;
        break;
      case "quantity":
        compareValue = a.quantity - b.quantity;
        break;
      case "name":
      default:
        compareValue = a.name.localeCompare(b.name);
    }

    return order === "asc" ? compareValue : -compareValue;
  });

  return sorted;
};

/**
 * Group cart items by category/location
 * @param items - Array of cart items
 * @returns Object dengan items digroup
 */
export const groupCartItems = (items: CartItem[]) => {
  return items.reduce(
    (groups, item) => {
      const location = item.location || "Other";
      if (!groups[location]) {
        groups[location] = [];
      }
      groups[location].push(item);
      return groups;
    },
    {} as Record<string, CartItem[]>,
  );
};
