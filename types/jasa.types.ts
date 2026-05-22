// ─── Jasa Types ──────────────────────────────────────────────────────────────

export type KategoriId = "semua" | "kebersihan" | "kendaraan" | "pindahan" | "tukang";

export interface Kategori {
  id: KategoriId;
  label: string;
}

export interface JasaItem {
  id: string;
  kategori: Exclude<KategoriId, "semua">;
  nama: string;
  deskripsi: string;
  harga: number;
  satuan: string;
  icon: string;
  badge: string | null;
  badgeColor: string | null;
  rating: number;
  ulasan: number;
  estimasi: string;
  tersedia: boolean;
  warna: string;
  warnaLight: string;
}

export interface StatItem {
  icon: string;
  val: string;
  label: string;
  color: string;
}

// ─── Product Types (dari Firebase) ────────────────────────────────────────────

export type ProductCategory = "Kebersihan" | "Makanan" | "Minuman" | "Cemilan" | "sayur";

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  image: string;
  stock: number;
  sellerId: string;
  createdAt: number;
}

export interface ProductsState {
  items: Product[];
  loading: boolean;
  error: string | null;
  activeCategory: ProductCategory;
  allowedCategories: ProductCategory[];
}

export interface ScreenConfig {
  title: string;
  allowedCategories: ProductCategory[];
}

export interface CategoriesState {
  byGroup: Record<string, ProductCategory[]>; // { "jasa": [...], "produk": [...] }
  loading: boolean;
  error: string | null;
}
