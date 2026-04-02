import { Tabs } from "expo-router";
import React from "react";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";

import { HapticTab } from "@/components/haptic-tab";
import { TabItem } from "@/components/ui/tab-item";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Platform } from "react-native";

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "light"];
  const isDark = colorScheme === "dark";
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaProvider>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarButton: HapticTab,
          tabBarShowLabel: false,
          tabBarStyle: {
            height: Platform.OS === "ios" ? 88 : 64 + insets.bottom,
            paddingBottom: Platform.OS === "ios" ? 20 : insets.bottom + 8,
            paddingTop: 0,
            backgroundColor: isDark ? "#13151f" : "#ffffff",
            borderTopWidth: 0.5,
            borderTopColor: isDark ? "#1e2130" : "#e8eaed",
            // iOS shadow
            shadowColor: isDark ? "#000" : "#1a1a2e",
            shadowOffset: { width: 0, height: -4 },
            shadowOpacity: isDark ? 0.4 : 0.08,
            shadowRadius: 12,
            // Android elevation
            elevation: 16,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            tabBarIcon: ({ focused }) => <TabItem icon="house.fill" label="Home" focused={focused} color={theme.tint} />,
          }}
        />
        <Tabs.Screen
          name="explore"
          options={{
            tabBarIcon: ({ focused }) => <TabItem icon="magnifyingglass" label="Explore" focused={focused} color={theme.tint} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            tabBarIcon: ({ focused }) => <TabItem icon="person.fill" label="Profile" focused={focused} color={theme.tint} />,
          }}
        />
      </Tabs>
    </SafeAreaProvider>
  );
}
