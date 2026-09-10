import { Tabs } from "expo-router";
import React from "react";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";

import { HapticTab } from "@/components/haptic-tab";
import { TabItem } from "@/components/ui/tab-item";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Platform } from "react-native";

export default function DriverTabLayout() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "dark"]; // Driver uses dark theme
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
            backgroundColor: "#0D0F14", // Dark background for driver
            borderTopWidth: 1,
            borderTopColor: "#1E293B",
            // iOS shadow
            shadowColor: "#000",
            shadowOffset: { width: 0, height: -4 },
            shadowOpacity: 0.3,
            shadowRadius: 12,
            // Android elevation
            elevation: 16,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            tabBarIcon: ({ focused }) => (
              <TabItem
                icon="list.bullet.rectangle"
                label="Orders"
                focused={focused}
                color={theme.tint}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="earnings"
          options={{
            tabBarIcon: ({ focused }) => (
              <TabItem
                icon="chart.bar.fill"
                label="Earnings"
                focused={focused}
                color={theme.tint}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="maps"
          options={{
            tabBarIcon: ({ focused }) => (
              <TabItem
                icon="map"
                label="Maps"
                focused={focused}
                color={theme.tint}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="account"
          options={{
            tabBarIcon: ({ focused }) => (
              <TabItem
                icon="person.circle"
                label="Account"
                focused={focused}
                color={theme.tint}
              />
            ),
          }}
        />
      </Tabs>
    </SafeAreaProvider>
  );
}
