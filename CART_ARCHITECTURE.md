# 🛒 Cart Feature Architecture & Best Practices

## 📋 Overview

Fitur cart yang telah dibuat mengikuti arsitektur yang scalable dan maintainable dengan separation of concerns yang jelas.

---

## 📁 File Structure

```
app/
  ├── cart.tsx                    # Cart screen - halaman utama cart
  ├── _layout.tsx                 # Updated dengan cart route
  └── (tabs)/
      └── explore.tsx             # Dengan FloatingButton

hooks/
  └── useCart.ts                  # Custom hook untuk cart logic

components/
  ├── ui/
  │   └── floating-button.tsx     # FAB dengan badge
  └── cart/
      ├── cart-item.tsx           # Item card dengan CRUD controls
      ├── cart-empty-state.tsx    # Empty state UI
      └── cart-summary.tsx        # Summary & checkout

lib/
  └── cart-utils.ts              # Utility functions

redux/
  ├── index.ts                   # Updated dengan cart reducer
  └── slices/
      └── cartSlices.ts          # Cart state management
```

---

## 🏗️ Architecture Pattern

### 1. **State Management (Redux)**

**File**: `redux/slices/cartSlices.ts`

```typescript
// Store struktur
{
  cart: {
    items: [
      {
        id: string,
        name: string,
        price: number,
        image?: string,
        quantity: number,
        location: string,
        rating?: string
      }
    ]
  }
}
```

**Actions**:

- `addToCart(item)` - Add/merge item ke cart
- `removeFromCart(itemId)` - Hapus item
- `updateQuantity(id, quantity)` - Update jumlah
- `clearCart()` - Kosongkan semua

---

### 2. **Custom Hook (useCart)**

**File**: `hooks/useCart.ts`

Menyediakan interface yang clean untuk komponen:

```typescript
const {
  items, // CartItem[]
  totalPrice, // number
  totalItems, // number
  addItem, // (item: CartItem) => void
  removeItem, // (itemId: string) => void
  updateItemQuantity, // (itemId: string, quantity: number) => void
  clear, // () => void
  isItemInCart, // (itemId: string) => boolean
} = useCart();
```

**Keuntungan**:
✅ Abstraksi Redux complexity  
✅ Reusable di berbagai komponen  
✅ Single source of truth untuk cart logic  
✅ Mudah untuk test

---

### 3. **Component Hierarchy**

```
CartScreen
├── Header (dengan badge)
├── CartEmptyState (jika kosong)
├── FlatList
│   └── CartItemCard (multiple)
│       ├── Product info
│       ├── Quantity controls (+ / -)
│       └── Delete button
└── CartSummary
    ├── Summary details
    └── Action buttons (Checkout, Continue Shopping)

ExploreScreen
├── ExploreHeader
├── ExploreList
│   └── ExploreCard (dengan add to cart)
└── FloatingButton (navigate ke cart)
```

---

## 🔄 CRUD Operations

### **CREATE** - Add to Cart

```typescript
// Di explore-card.tsx
const handleAddToCart = () => {
  if (!user) {
    // Show login prompt
  }

  dispatch(addToCart({
    id: item.id,
    name: item.name,
    price: item.price,
    quantity: 1,
    ...
  }));
};
```

### **READ** - Display Cart

```typescript
// Di cart.tsx
const { items, totalPrice, totalItems } = useCart();

<FlatList
  data={items}
  renderItem={({ item }) => (
    <CartItemCard item={item} />
  )}
/>
```

### **UPDATE** - Modify Quantity

```typescript
// Di cart-item.tsx
const handleAddQuantity = () => {
  updateItemQuantity(item.id, item.quantity + 1);
};

const handleSubtractQuantity = () => {
  updateItemQuantity(item.id, item.quantity - 1);
  // Otomatis delete kalau quantity <= 0
};
```

### **DELETE** - Remove Item

```typescript
// Di cart-item.tsx
const handleDelete = () => {
  Alert.alert("Hapus?", "Yakin?", [{ text: "Hapus", onPress: () => removeItem(item.id) }]);
};
```

---

## 🎯 Best Practices Implemented

### 1. **Separation of Concerns**

- Redux untuk state management
- Hooks untuk business logic
- Components untuk UI
- Utils untuk helper functions

### 2. **Scalability**

- Easy to add new features (tax, shipping, coupon, dll)
- Redux middleware siap untuk async operations
- Komponen modular dan reusable

### 3. **Performance**

- FlatList dengan keyExtractor
- Memoization ready (bisa ditambah React.memo)
- Efficient re-renders dengan Redux selectors

### 4. **User Experience**

- Confirmation dialogs untuk destructive actions
- Loading states untuk checkout
- Empty state dengan CTA
- Badge untuk cart count
- Smooth animations possible (Reanimated available)

### 5. **Maintainability**

- Clear type definitions (TypeScript)
- Descriptive function/component names
- Comments untuk complex logic
- Error handling & validation

### 6. **Code Organization**

- Related files grouped di folders
- Consistent naming conventions
- DRY principle applied

---

## 🚀 How to Use

### **1. Add to Cart di Explore Screen**

Sudah implemented di `explore-card.tsx` dengan auth check.

### **2. Access Cart from Floating Button**

Sudah implemented di `explore.tsx` dengan FloatingButton yang navigate ke `/cart`.

### **3. Display Cart di Any Screen**

```typescript
import { FloatingButton } from "@/components/ui/floating-button";

export default function AnyScreen() {
  return (
    <>
      {/* Konten */}
      <FloatingButton />
    </>
  );
}
```

### **4. Use Cart Hook di Custom Components**

```typescript
import { useCart } from "@/hooks/useCart";

function MyComponent() {
  const { items, totalPrice } = useCart();

  return (
    <Text>Total: {totalPrice}</Text>
  );
}
```

---

## 🔮 Future Enhancements

### Phase 2:

- [ ] Coupon/promo codes
- [ ] Tax & shipping calculation
- [ ] Payment gateway integration
- [ ] Order history

### Phase 3:

- [ ] Wishlist feature
- [ ] Saved for later
- [ ] Cart recovery (abandoned cart)
- [ ] Quantity presets

### Phase 4:

- [ ] Multi-vendor cart
- [ ] Analytics tracking
- [ ] Personalized recommendations
- [ ] Real-time inventory check

---

## 📊 Redux DevTools Integration

To inspect cart state:

```bash
# Install Redux DevTools Extension di browser
# Kemudian checkout store state di DevTools
```

---

## 🧪 Testing Strategy

```typescript
// Unit test untuk useCart hook
describe("useCart", () => {
  it("should add item to cart", () => {
    // Test addItem
  });

  it("should calculate total correctly", () => {
    // Test totalPrice
  });

  // ... lebih banyak tests
});
```

---

## 📝 Integration Checklist

- [x] Redux setup dengan cartSlice
- [x] Custom useCart hook
- [x] Cart screen dengan CRUD
- [x] FloatingButton component
- [x] Add to cart di explore-card
- [x] Empty state handling
- [x] Cart summary & checkout
- [x] Utility functions
- [ ] Backend API integration
- [ ] Payment processing
- [ ] Order confirmation
- [ ] Push notifications

---

## 🆘 Common Issues & Solutions

### Issue: "Cannot read property 'items' of undefined"

**Solution**: Pastikan Redux store sudah di-wrap dengan `<Provider store={store}>` di app root.

### Issue: Floating button tidak appear

**Solution**: Pastikan `FloatingButton` di-import dan di-render di halaman.

### Issue: Cart state tidak persist setelah refresh

**Solution**: Tambahkan localStorage persistence ke Redux middleware.

---

## 📚 References

- Redux Toolkit: https://redux-toolkit.js.org/
- React Redux Hooks: https://react-redux.js.org/api/hooks
- Expo Router: https://docs.expo.dev/routing/introduction/
- React Native: https://reactnative.dev/
