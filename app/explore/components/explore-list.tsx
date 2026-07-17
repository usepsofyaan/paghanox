import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import useExplore from "../hooks/use-explore";
import ExploreCard from "./explore-card";

type ExploreListProps = {
  category: string;
};

export default function ExploreList({ category }: ExploreListProps) {
  const { data, loading, error } = useExplore(category);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "#EF4444" }}>Error: {error}</Text>
      </View>
    );
  }

  return <FlatList data={data} keyExtractor={(item) => item.id} renderItem={({ item }) => <ExploreCard item={item} />} contentContainerStyle={styles.list} showsVerticalScrollIndicator={false} />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
});
