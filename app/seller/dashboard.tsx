import React from "react";
import { StyleSheet, Text, View } from "react-native";

export default function SellerDashboard() {
  return (
    <View style={styles.container}>
      <Text>This is the seller dashboard</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
});
