import { onValue, ref } from "firebase/database";
import { useEffect, useState } from "react";
import { db } from "../lib/firebase";

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  stock: number;
  sellerId: string;
  createdAt: number;
};

// ─── Hook: Ambil kategori dari /productCategory ───────
function useCategories() {
  const [categories, setCategories] = useState<string[]>(["Semua"]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const categoryRef = ref(db, "productCategory");

    const unsubscribe = onValue(categoryRef, (snapshot) => {
      if (snapshot.exists()) {
        // Keys dari /productCategory = nama kategori
        const categoryKeys = Object.keys(snapshot.val()); // ["sayur", ...]

        // Kapitalisasi huruf pertama untuk tampilan
        const formatted = categoryKeys.map((key) => key.charAt(0).toUpperCase() + key.slice(1));

        setCategories(["Semua", ...formatted.sort()]);
      } else {
        setCategories(["Semua"]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { categories, loading };
}

// ─── Hook: Ambil semua produk dari /products ──────────
function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const productsRef = ref(db, "products");

    const unsubscribe = onValue(productsRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        const productList: Product[] = Object.entries(data).map(([id, val]: [string, any]) => ({ id, ...val }));
        // Sort by createdAt terbaru
        productList.sort((a, b) => b.createdAt - a.createdAt);
        setProducts(productList);
      } else {
        setProducts([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { products, loading };
}
