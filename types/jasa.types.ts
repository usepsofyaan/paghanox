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
