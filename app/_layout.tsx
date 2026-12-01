import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import { Provider } from "react-redux";
import useAuthListener from "../hooks/useAuthListener";
import { store } from "../redux";

export const unstable_settings = {
  anchor: "(tabs)",
  "(driver)": { initialRouteName: "index" },
};

// Warna biru utama aplikasi
const BLUE = "#6366F1";

function AppContent() {
  useAuthListener();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        // Status bar global untuk semua screen
        contentStyle: { backgroundColor: BLUE },
      }}
    >
      <Stack.Screen
        name="(tabs)"
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: BLUE },
        }}
      />
      <Stack.Screen
        name="(driver)"
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: BLUE },
        }}
      />
      <Stack.Screen
        name="explore/screens/explore-all"
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: BLUE },
        }}
      />
      <Stack.Screen
        name="explore/screens/menu-detail"
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: BLUE },
        }}
      />
      <Stack.Screen
        name="cart"
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: BLUE },
        }}
      />
      <Stack.Screen
        name="foodper"
        options={{
          presentation: "modal",
          title: "Foodper",
          contentStyle: { backgroundColor: BLUE },
        }}
      />
      <Stack.Screen
        name="home/screens/select-location"
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: BLUE },
        }}
      />
      <Stack.Screen
        name="home/screens/select-service"
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: BLUE },
        }}
      />
      <Stack.Screen
        name="gojper"
        options={{
          presentation: "modal",
          title: "Gojper",
          contentStyle: { backgroundColor: BLUE },
        }}
      />
      <Stack.Screen
        name="seller/dashboard"
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: BLUE },
        }}
      />
      <Stack.Screen
        name="seller/seller-products"
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: BLUE },
        }}
      />
      <Stack.Screen
        name="seller/add-products"
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: BLUE },
        }}
      />
      <Stack.Screen
        name="signin"
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: BLUE },
        }}
      />
      <Stack.Screen
        name="signup"
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: BLUE },
        }}
      />
      <Stack.Screen
        name="seller/sell"
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: BLUE },
        }}
      />
      <Stack.Screen
        name="seller/orders/orders-screen"
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: BLUE },
        }}
      />
      <Stack.Screen
        name="seller/orders/[order-Id]"
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: BLUE },
        }}
      />
      <Stack.Screen
        name="jasaku"
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: BLUE },
        }}
      />
      <Stack.Screen
        name="jasaku-service/[serviceId]"
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: BLUE },
        }}
      />
      <Stack.Screen
        name="jasaku-order/[orderId]"
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: BLUE },
        }}
      />
      <Stack.Screen
        name="jasa-provider/index"
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: BLUE },
        }}
      />
      <Stack.Screen
        name="jasa-provider/add-service"
        options={{
          headerShown: false,
          contentStyle: { backgroundColor: BLUE },
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <StatusBar style="light" backgroundColor={BLUE} />
      <AppContent />
    </Provider>
  );
}
