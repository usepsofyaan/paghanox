import { useEffect, useState } from "react";
import { auth } from "../lib/firebase";
import { deleteProductService, getProductsByIds, listenSellerProductIds } from "../lib/productService";
import { getCurrentSellerBusinessType, requireSellerBusinessType } from "../lib/services/sellerAccess";

export default function useSellerProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    const loadProducts = async () => {
      try {
        const businessType = await getCurrentSellerBusinessType();
        if (!active) return;
        if (businessType !== "product") {
          setError(
            businessType === "service"
              ? "Akun seller jasa tidak dapat mengakses daftar produk."
              : "Lengkapi jenis usaha seller terlebih dahulu.",
          );
          setLoading(false);
          return;
        }

        const user = auth.currentUser;
        if (!user) throw new Error("Silakan masuk terlebih dahulu.");

        unsubscribe = listenSellerProductIds(user.uid, async (snapshot: any) => {
          try {
            if (!snapshot.exists()) {
              if (!active) return;
              setProducts([]);
              setLoading(false);
              return;
            }

            const ids = Object.keys(snapshot.val());
            const list = await getProductsByIds(ids);
            list.sort((a, b) => b.createdAt - a.createdAt);

            if (!active) return;
            setProducts(list);
            setLoading(false);
          } catch (loadError) {
            if (!active) return;
            setError(loadError instanceof Error ? loadError.message : "Gagal memuat produk.");
            setLoading(false);
          }
        });
      } catch (loadError) {
        if (!active) return;
        setError(loadError instanceof Error ? loadError.message : "Gagal memeriksa akses seller.");
        setLoading(false);
      }
    };

    void loadProducts();
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  const deleteProduct = async (product: any) => {
    const user = auth.currentUser;
    if (!user) throw new Error("Silakan masuk terlebih dahulu.");
    await requireSellerBusinessType("product");
    await deleteProductService(product.id, user.uid, product.category);
  };

  return {
    products,
    loading,
    error,
    deleteProduct,
  };
}
