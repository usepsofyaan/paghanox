import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import { Provider } from "react-redux";
import useAuthListener from "../hooks/useAuthListener";
import { store } from "../redux";

import { useColorScheme } from "@/hooks/use-color-scheme";

export const unstable_settings = {
  anchor: "(tabs)",
};

function AppContent() {
  useAuthListener();

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="modal" options={{ presentation: "modal", title: "Modal" }} />
      <Stack.Screen name="seller/dashboard" options={{ headerShown: false }} />
      <Stack.Screen name="seller/seller-products" options={{ headerShown: false }} />
      <Stack.Screen name="seller/add-products" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <Provider store={store}>
      <AppContent />
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
    </Provider>
  );
}
