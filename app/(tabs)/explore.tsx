import { Ionicons } from "@expo/vector-icons";
import { FloatingButton } from "@/components/ui/floating-button";
import { useState } from "react";
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ExploreCard from "../explore/components/explore-card";
import ExploreHeader from "../explore/components/explore-header";
import useExplore from "../explore/hooks/use-explore";

export default function ExploreScreen() {
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch data berdasarkan category
  const { data, loading, error } = useExplore(activeCategory);

  // Logika filter search
  const filteredData = searchQuery
    ? data.filter(
        (item) =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const isSearching = searchQuery.length > 0;

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView style={styles.container} edges={["top"]}>
      <ExploreHeader
        onCategoryChange={setActiveCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {isSearching ? (
        // Search Results View
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.searchResultsContainer}>
            <Text style={styles.searchResultsTitle}>
              Hasil pencarian "{searchQuery}"
            </Text>

            {filteredData.length > 0 ? (
              <View style={styles.searchResultsList}>
                {filteredData.map((item) => (
                  <ExploreCard key={item.id} item={item} />
                ))}
              </View>
            ) : (
              <View style={styles.emptySearch}>
                <Ionicons name="search-outline" size={60} color="#6B6B7E" />
                <Text style={styles.emptySearchText}>
                  Tidak ada hasil untuk "{searchQuery}"
                </Text>
                <Text style={styles.emptySearchSubtext}>
                  Coba kata kunci lain
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      ) : (
        // Normal List View
        <>
          {loading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color="#6366F1" />
            </View>
          ) : error ? (
            <View style={styles.center}>
              <Text style={styles.errorText}>Error: {error}</Text>
            </View>
          ) : (
            <FlatList
              data={data}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => <ExploreCard item={item} />}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
            />
          )}
        </>
      )}

      {!isSearching && <FloatingButton />}
    </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EEF2FF",
  },

  // Center loading/error
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    color: "#EF4444",
    fontSize: 14,
  },

  // List
  list: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },

  // Search Results
  scrollView: {
    flex: 1,
  },
  searchResultsContainer: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 100,
  },
  searchResultsTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#F0F0FF",
    marginBottom: 16,
  },
  searchResultsList: {
    gap: 12,
  },

  // Empty Search State
  emptySearch: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptySearchText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#F0F0FF",
    marginTop: 16,
    textAlign: "center",
  },
  emptySearchSubtext: {
    fontSize: 14,
    color: "#6B6B7E",
    marginTop: 4,
    textAlign: "center",
  },
});
