import { get, getDatabase, onValue, ref, update } from "firebase/database";
import { requireSellerBusinessType } from "@/lib/services/sellerAccess";

export const listenSellerProductIds = (sellerId: string, callback: any) => {
  const db = getDatabase();
  const sellerRef = ref(db, `sellerProducts/${sellerId}`);

  return onValue(sellerRef, callback);
};

export const getProductsByIds = async (ids: string[]) => {
  const db = getDatabase();

  const promises = ids.map((id) => get(ref(db, `products/${id}`)));

  const snaps = await Promise.all(promises);

  const list: any[] = [];

  snaps.forEach((snap, i) => {
    if (snap.exists()) {
      list.push({
        id: ids[i],
        ...snap.val(),
      });
    }
  });

  return list;
};

export const deleteProductService = async (productId: string, sellerId: string, category: string) => {
  await requireSellerBusinessType("product");
  const db = getDatabase();

  const updates: any = {};
  updates[`products/${productId}`] = null;
  updates[`sellerProducts/${sellerId}/${productId}`] = null;
  updates[`productCategory/${category}/${productId}`] = null;

  await update(ref(db), updates);
};
