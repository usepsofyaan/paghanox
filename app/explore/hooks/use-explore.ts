import { off, onValue, ref } from "firebase/database";
import { useEffect, useState } from "react";
import { db } from "../../../lib/firebase";

export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  image: string;
  sellerId: string;
  createdAt: number;
}

interface UseExploreReturn {
  data: Product[];
  loading: boolean;
  error: string | null;
}

export default function useExplore(activeCategory: string = "Semua"): UseExploreReturn {
  const [data, setData] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const productsRef = ref(db, "products");

    const unsubscribe = onValue(
      productsRef,
      (snapshot) => {
        if (!snapshot.exists()) {
          setData([]);
          setLoading(false);
          return;
        }

        const raw = snapshot.val() as Record<string, Omit<Product, "id">>;

        const result: Product[] = Object.entries(raw)
          .map(([id, product]) => ({ id, ...product }))
          .filter((p) => activeCategory === "Semua" || p.category === activeCategory)
          .sort((a, b) => b.createdAt - a.createdAt);

        setData(result);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return () => off(productsRef);
  }, [activeCategory]); // re-filter setiap activeCategory berubah

  return { data, loading, error };
}
