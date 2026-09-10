import { IconSymbol } from "@/components/ui/icon-symbol";
import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";

type TabItemProps = {
  icon: any;
  label: string;
  focused: boolean;
  color: string;
  badge?: number;
};

export function TabItem({ icon, label, focused, color, badge }: TabItemProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const pillAnim = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: focused ? 1 : 1,
        useNativeDriver: true,
      }),
      Animated.timing(glowAnim, {
        toValue: focused ? 1 : 0,
        duration: 250,
        useNativeDriver: false,
      }),
      Animated.spring(pillAnim, {
        toValue: focused ? 1 : 0,
        useNativeDriver: true,
        tension: 80,
        friction: 8,
      }),
    ]).start();
  }, [focused]);

  const iconTranslateY = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -1],
  });

  const iconBgScale = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.6, 1],
  });

  const iconBgOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const pillScaleX = pillAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <View style={styles.container}>
      {/* pill indikator atas */}
      <Animated.View
        style={[
          styles.activePill,
          {
            backgroundColor: color,
            transform: [{ scaleX: pillScaleX }],
            opacity: pillAnim,
          },
        ]}
      />

      {/* icon area */}
      <Animated.View style={[styles.iconWrapper, { transform: [{ translateY: iconTranslateY }] }]}>
        {/* background glow saat aktif */}
        <Animated.View
          style={[
            styles.iconBg,
            {
              backgroundColor: color + "20",
              transform: [{ scale: iconBgScale }],
              opacity: iconBgOpacity,
            },
          ]}
        />

        <View style={styles.iconContainer}>
          <IconSymbol size={22} name={icon} color={focused ? color : "#4a5068"} />

          {/* badge */}
          {badge && badge > 0 ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{badge > 99 ? "99+" : badge}</Text>
            </View>
          ) : null}
        </View>
      </Animated.View>

      <Text style={[styles.label, { color: focused ? color : "#4a5068" }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 6,
    paddingBottom: 4, // ← tambahkan ini
    minHeight: 64, // ← pastikan ada ruang cukup
    overflow: "visible",
    // width: "100%",
    minWidth: 80,
  },

  activePill: {
    position: "absolute",
    top: 0,
    height: 3,
    width: 32,
    borderRadius: 0,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },

  iconWrapper: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 3,
  },

  iconBg: {
    position: "absolute",
    width: 36,
    height: 36,
    borderRadius: 10,
  },

  iconContainer: {
    position: "relative",
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },

  label: {
    fontSize: 12,
    fontWeight: "500",
    letterSpacing: 0,
    marginTop: 3, // ← sedikit jarak dari icon
    includeFontPadding: false, // ← Android: hilangkan padding default font
    textAlignVertical: "center",
  },

  badge: {
    position: "absolute",
    top: -5,
    right: -10,
    backgroundColor: "#ff4d6d",
    borderRadius: 8,
    paddingHorizontal: 4,
    minWidth: 14,
    height: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#13151f", // sesuaikan dengan warna tab bar background
  },

  badgeText: {
    color: "#fff",
    fontSize: 9,
    fontWeight: "700",
    lineHeight: 12,
  },
});
