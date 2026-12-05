import { get, ref } from "firebase/database";
import { auth, db } from "@/lib/firebase";
import type { SellerBusinessType } from "@/types/seller";

export async function getCurrentSellerBusinessType(): Promise<SellerBusinessType | null> {
  const user = auth.currentUser;
  if (!user) throw new Error("Silakan masuk terlebih dahulu.");

  const snapshot = await get(ref(db, `users/${user.uid}`));
  if (!snapshot.exists()) return null;

  const userData = snapshot.val();
  if (userData.role === "jasa") return "service";
  if (userData.role !== "seller") return null;

  const businessType = userData.sellerProfile?.businessType;
  return businessType === "product" || businessType === "service" ? businessType : null;
}

export async function requireSellerBusinessType(expected: SellerBusinessType): Promise<void> {
  const businessType = await getCurrentSellerBusinessType();
  if (businessType !== expected) {
    throw new Error(
      expected === "product"
        ? "Fitur ini hanya tersedia untuk akun seller produk."
        : "Fitur ini hanya tersedia untuk akun seller jasa.",
    );
  }
}
