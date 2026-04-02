import { useEffect, useState } from "react";

export type ExploreItem = {
  id: string;
  title: string;
  location: string;
  distance?: string;
  emoji?: string;
  thumbBg?: string;
  rating?: string;
  price: number;
  originalPrice?: number;
  category?: string;
};

export default function useExplore() {
  const [data, setData] = useState<ExploreItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const dummy: ExploreItem[] = [
      {
        id: "1",
        title: "Mie Ayam Spesial",
        location: "Warung Pak Budi",
        distance: "1.2 km",
        emoji: "🍜",
        thumbBg: "#2D1B69",
        rating: "4.8",
        price: 18000,
        category: "Makanan",
      },
      {
        id: "2",
        title: "Boba Brown Sugar",
        location: "Boba Nusantara",
        distance: "0.8 km",
        emoji: "🧋",
        thumbBg: "#1a2d1a",
        rating: "4.9",
        price: 17500,
        originalPrice: 25000,
        category: "Minuman",
      },
      {
        id: "3",
        title: "Ayam Geprek Crispy",
        location: "Dapur Geprek",
        distance: "2.1 km",
        emoji: "🍗",
        thumbBg: "#2d1a0e",
        rating: "4.7",
        price: 22000,
        category: "Makanan",
      },
      {
        id: "4",
        title: "Es Teh Susu Tarik",
        location: "Kedai Teh Kita",
        distance: "0.5 km",
        emoji: "🍵",
        thumbBg: "#1a1a2d",
        rating: "4.6",
        price: 8000,
        category: "Minuman",
      },
      {
        id: "5",
        title: "Martabak Manis Coklat",
        location: "Martabak 77",
        distance: "1.8 km",
        emoji: "🥞",
        thumbBg: "#2d2010",
        rating: "4.8",
        price: 35000,
        category: "Snack",
      },
    ];

    setTimeout(() => {
      setData(dummy);
      setLoading(false);
    }, 500);
  }, []);

  return { data, loading };
}
