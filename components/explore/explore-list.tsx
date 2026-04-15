import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import useExplore from "../../hooks/use-explore";
import ExploreCard from "./explore-card";

export default function ExploreList() {
  const { data, loading, error } = useExplore();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6C5CE7" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text>Error: {error}</Text>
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
