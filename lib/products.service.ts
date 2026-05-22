import { onValue, ref } from "firebase/database";
import { Product, ProductCategory } from "../types/jasa.types";
import { db } from "./firebase";

/**
 * Fetch all product IDs for specific categories
 */
export async function getProductIdsByCategories(categories: ProductCategory[]): Promise<string[]> {
  if (categories.length === 0) return [];

  try {
    const allIds: Set<string> = new Set();

    for (const category of categories) {
      const categoryRef = ref(db, `productCategory/${category}`);

      await new Promise<void>((resolve, reject) => {
        onValue(
          categoryRef,
          (snapshot) => {
            if (snapshot.exists()) {
              const ids = Object.keys(snapshot.val());
              ids.forEach((id) => allIds.add(id));
            }
            resolve();
          },
          reject,
          { onlyOnce: true },
        );
      });
    }

    return Array.from(allIds);
  } catch (error) {
    console.error(`Error fetching product IDs for categories:`, error);
    throw error;
  }
}

/**
 * Fetch all product IDs for a specific category
 */
export async function getProductIdsByCategory(category: ProductCategory): Promise<string[]> {
  return getProductIdsByCategories([category]);
}

/**
 * Fetch full product details for given product IDs
 */
export async function getProductsByIds(productIds: string[]): Promise<Product[]> {
  if (productIds.length === 0) return [];

  try {
    const productsRef = ref(db, "products");

    return new Promise((resolve, reject) => {
      onValue(
        productsRef,
        (snapshot) => {
          if (snapshot.exists()) {
            const allProducts = snapshot.val();
            const filtered: Product[] = productIds
              .map((id) => {
                const product = allProducts[id];
                if (product) {
                  return {
                    id,
                    name: product.name,
                    category: product.category,
                    price: product.price,
                    image: product.image,
                    stock: product.stock,
                    sellerId: product.sellerId,
                    createdAt: product.createdAt,
                  } as Product;
                }
                return null;
              })
              .filter((p) => p !== null) as Product[];

            resolve(filtered);
          } else {
            resolve([]);
          }
        },
        reject,
        { onlyOnce: true },
      );
    });
  } catch (error) {
    console.error("Error fetching products by IDs:", error);
    throw error;
  }
}

/**
 * Set up real-time listener for products in a specific category
 * Returns unsubscribe function for cleanup
 */
export function onProductsListener(category: ProductCategory, onUpdate: (products: Product[]) => void, onError: (error: Error) => void): () => void {
  try {
    // First, listen to productCategory to get IDs
    const categoryRef = ref(db, `productCategory/${category}`);

    const unsubscribeCategory = onValue(
      categoryRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const productIds = Object.keys(snapshot.val());

          // Then listen to products and filter by IDs
          const productsRef = ref(db, "products");
          const unsubscribeProducts = onValue(
            productsRef,
            (productsSnapshot) => {
              if (productsSnapshot.exists()) {
                const allProducts = productsSnapshot.val();
                const filtered: Product[] = productIds
                  .map((id) => {
                    const product = allProducts[id];
                    if (product) {
                      return {
                        id,
                        name: product.name,
                        category: product.category,
                        price: product.price,
                        image: product.image,
                        stock: product.stock,
                        sellerId: product.sellerId,
                        createdAt: product.createdAt,
                      } as Product;
                    }
                    return null;
                  })
                  .filter((p) => p !== null) as Product[];

                onUpdate(filtered);
              } else {
                onUpdate([]);
              }
            },
            (error) => {
              console.error("Error listening to products:", error);
              onError(error as Error);
            },
          );

          // Return cleanup function
          return () => {
            unsubscribeProducts();
            unsubscribeCategory();
          };
        } else {
          onUpdate([]);
          // Return cleanup function
          return () => {
            unsubscribeCategory();
          };
        }
      },
      (error) => {
        console.error("Error listening to category:", error);
        onError(error as Error);
      },
    );

    // Return cleanup that unsubscribes from category listener
    return () => {
      unsubscribeCategory();
    };
  } catch (error) {
    console.error("Error setting up products listener:", error);
    onError(error as Error);
    return () => {}; // Return empty unsubscribe function
  }
}

/**
 * Set up real-time listener for products in multiple categories
 * Returns unsubscribe function for cleanup
 */
export function onProductsListenerMultiCategory(categories: ProductCategory[], onUpdate: (products: Product[]) => void, onError: (error: Error) => void): () => void {
  if (categories.length === 0) {
    onUpdate([]);
    return () => {};
  }

  try {
    const unsubscribers: (() => void)[] = [];
    const categoryIdMap: Map<ProductCategory, string[]> = new Map();
    let isInitialized = false;
    let initializedCount = 0;

    // Setup listeners for each category to get product IDs
    categories.forEach((category) => {
      const categoryRef = ref(db, `productCategory/${category}`);

      const unsubscribe = onValue(
        categoryRef,
        (snapshot) => {
          if (snapshot.exists()) {
            categoryIdMap.set(category, Object.keys(snapshot.val()));
          } else {
            categoryIdMap.set(category, []);
          }

          initializedCount++;
          if (initializedCount === categories.length && !isInitialized) {
            isInitialized = true;
            setupProductsListener();
          }
        },
        (error) => {
          console.error(`Error listening to category ${category}:`, error);
          onError(error as Error);
        },
      );

      unsubscribers.push(unsubscribe);
    });

    // Setup listener for products node after all categories are initialized
    const setupProductsListener = () => {
      const productsRef = ref(db, "products");
      const unsubscribeProducts = onValue(
        productsRef,
        (snapshot) => {
          if (snapshot.exists()) {
            const allProducts = snapshot.val();
            const allProductIds = Array.from(categoryIdMap.values()).flat();
            const filtered: Product[] = allProductIds
              .map((id) => {
                const product = allProducts[id];
                if (product) {
                  return {
                    id,
                    name: product.name,
                    category: product.category,
                    price: product.price,
                    image: product.image,
                    stock: product.stock,
                    sellerId: product.sellerId,
                    createdAt: product.createdAt,
                  } as Product;
                }
                return null;
              })
              .filter((p) => p !== null) as Product[];

            onUpdate(filtered);
          } else {
            onUpdate([]);
          }
        },
        (error) => {
          console.error("Error listening to products:", error);
          onError(error as Error);
        },
      );

      unsubscribers.push(unsubscribeProducts);
    };

    // Return cleanup function
    return () => {
      unsubscribers.forEach((unsub) => unsub());
    };
  } catch (error) {
    console.error("Error setting up products listener:", error);
    onError(error as Error);
    return () => {};
  }
}
