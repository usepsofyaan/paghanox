import { FloatingButton } from "@/components/ui/floating-button";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ExploreHeader from "../../components/explore/explore-header";
import ExploreList from "../../components/explore/explore-list";

export default function ExploreScreen() {
  const [activeCategory, setActiveCategory] = useState("Semua");
  return (
    <SafeAreaView style={styles.container}>
      <ExploreHeader onCategoryChange={setActiveCategory} />
      <ExploreList category={activeCategory} />
      <FloatingButton />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A0A0F",
  },
});
