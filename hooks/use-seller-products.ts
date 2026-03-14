import { useEffect, useState } from "react";
import { auth } from "../lib/firebase";
import { deleteProductService, getProductsByIds, listenSellerProductIds } from "../lib/productService";

export default function useSellerProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const unsubscribe = listenSellerProductIds(user.uid, async (snapshot: any) => {
      if (!snapshot.exists()) {
        setProducts([]);
        setLoading(false);
        return;
      }

      const ids = Object.keys(snapshot.val());

      const list = await getProductsByIds(ids);

      list.sort((a, b) => b.createdAt - a.createdAt);

      setProducts(list);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const deleteProduct = async (product: any) => {
    const user = auth.currentUser;
    if (!user) return;

    await deleteProductService(product.id, user.uid, product.category);
  };

  return {
    products,
    loading,
    deleteProduct,
  };
}
