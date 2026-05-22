import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../redux";
import { setActiveCategory } from "../../redux/slices/productSlice";
import { ProductCategory } from "../../types/jasa.types";

interface KategoriPillsProps {
  // Allowed categories untuk di-render
  allowedCategories?: ProductCategory[];
  // For backward compatibility with old services
  activeKategori?: string;
  onKategoriChange?: (id: string) => void;
}

export function KategoriPills({ allowedCategories, activeKategori, onKategoriChange }: KategoriPillsProps): React.JSX.Element {
  const dispatch = useDispatch();
  const { activeCategory, allowedCategories: reduxAllowedCategories } = useSelector((state: RootState) => state.products);

  // Use Redux state if available, otherwise fall back to props
  const isUsingRedux = !activeKategori && !onKategoriChange;
  const categoriesToRender = isUsingRedux ? reduxAllowedCategories : allowedCategories || [];

  const handleCategoryPress = (category: ProductCategory) => {
    if (isUsingRedux) {
      dispatch(setActiveCategory(category));
    } else if (onKategoriChange) {
      onKategoriChange(category);
    }
  };

  const getCurrentActive = (): string => {
    if (isUsingRedux) {
      return activeCategory;
    }
    return activeKategori || "";
  };

  if (categoriesToRender.length === 0) {
    return <></>;
  }

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.container}>
      {categoriesToRender.map((category) => {
        const isActive = category === getCurrentActive();
        return (
          <TouchableOpacity
            key={category}
            onPress={() => handleCategoryPress(category)}
            style={[styles.pill, isActive && styles.pillActive]}
            activeOpacity={0.75}
            accessibilityLabel={`Filter kategori ${category}`}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
          >
            <Text style={[styles.pillLabel, isActive && styles.pillLabelActive]}>{category}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  pill: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E8E8EC",
  },
  pillActive: {
    backgroundColor: "#4361EE",
    borderColor: "#4361EE",
  },
  pillLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#7B7C8A",
  },
  pillLabelActive: {
    color: "#fff",
  },
});
