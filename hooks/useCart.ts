import { RootState } from "@/redux/index";
import { addToCart, CartItem, clearCart, removeFromCart, updateQuantity } from "@/redux/slices/cartSlices";
import { useDispatch, useSelector } from "react-redux";

/**
 * Custom hook untuk mengelola cart operations
 * Menyediakan interface yang clean untuk CRUD operations di cart
 */
export const useCart = () => {
  const dispatch = useDispatch();
  const items = useSelector((state: RootState) => state.cart.items);

  // Hitung total harga
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Hitung total items
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  // Tambah item ke cart
  const addItem = (item: CartItem) => {
    dispatch(addToCart(item));
  };

  // Hapus item dari cart
  const removeItem = (itemId: string) => {
    dispatch(removeFromCart(itemId));
  };

  // Update quantity
  const updateItemQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(itemId);
    } else {
      dispatch(updateQuantity({ id: itemId, quantity }));
    }
  };

  // Kosongkan semua cart
  const clear = () => {
    dispatch(clearCart());
  };

  // Cek apakah item ada di cart
  const isItemInCart = (itemId: string) => {
    return items.some((item) => item.id === itemId);
  };

  return {
    items,
    totalPrice,
    totalItems,
    addItem,
    removeItem,
    updateItemQuantity,
    clear,
    isItemInCart,
  };
};
