import { Tabs } from "expo-router";
import React from "react";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { Platform } from "react-native";

import { HapticTab } from "@/components/haptic-tab";
import { TabItem } from "@/components/ui/tab-item";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";

function DriverTabLayoutContent() {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarShowLabel: false,
        tabBarStyle: {
          height: Platform.OS === "ios" ? 88 : 64 + insets.bottom,
          paddingBottom: Platform.OS === "ios" ? 20 : insets.bottom + 8,
          paddingTop: 0,
          backgroundColor: theme.tabBarBackground,
          borderTopWidth: 1,
          borderTopColor: theme.tabBarBorder,
          // iOS shadow
          shadowColor: theme.shadow,
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: isDark ? 0.3 : 0.08,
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
  );
}

export default function DriverTabLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <DriverTabLayoutContent />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
