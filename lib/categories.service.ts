import { onValue, ref } from "firebase/database";
import { ProductCategory } from "../types/jasa.types";
import { db } from "./firebase";

/**
 * Fetch categories for a specific group from Firebase
 * Firebase structure:
 * {
 *   "categories": {
 *     "jasa": ["Kebersihan", "Kendaraan", "Pindahan", "Tukang"],
 *     "produk": ["Makanan", "Minuman", "Cemilan", "sayur"]
 *   }
 * }
 */
export async function getCategoriesByGroup(group: string): Promise<ProductCategory[]> {
  try {
    const categoriesRef = ref(db, `categories/${group}`);

    return new Promise((resolve, reject) => {
      onValue(
        categoriesRef,
        (snapshot) => {
          if (snapshot.exists()) {
            const categories = snapshot.val();
            resolve(categories as ProductCategory[]);
          } else {
            resolve([]);
          }
        },
        reject,
        { onlyOnce: true },
      );
    });
  } catch (error) {
    console.error(`Error fetching categories for group ${group}:`, error);
    throw error;
  }
}

/**
 * Set up real-time listener for categories
 * Returns unsubscribe function
 */
export function onCategoriesListener(group: string, onUpdate: (categories: ProductCategory[]) => void, onError: (error: Error) => void): () => void {
  try {
    const categoriesRef = ref(db, `categories/${group}`);

    const unsubscribe = onValue(
      categoriesRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const categories = snapshot.val();
          onUpdate(categories as ProductCategory[]);
        } else {
          onUpdate([]);
        }
      },
      (error) => {
        console.error(`Error listening to categories for group ${group}:`, error);
        onError(error as Error);
      },
    );

    return unsubscribe;
  } catch (error) {
    console.error("Error setting up categories listener:", error);
    onError(error as Error);
    return () => {};
  }
}
