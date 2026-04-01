import { BottomTabBarButtonProps } from "@react-navigation/bottom-tabs";
import { PlatformPressable } from "@react-navigation/elements";
import * as Haptics from "expo-haptics";
import { useRef } from "react";
import { Animated } from "react-native";

export function HapticTab(props: BottomTabBarButtonProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = (ev: any) => {
    // Haptic feedback — lebih kuat saat pertama kali tab aktif
    if (process.env.EXPO_OS === "ios") {
      if (props.accessibilityState?.selected) {
        // Tab sudah aktif — feedback ringan saja
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } else {
        // Tab baru aktif — feedback medium
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
    } else {
      // Android — gunakan selection feedback
      Haptics.selectionAsync();
    }

    // Press-in scale animation
    Animated.spring(scaleAnim, {
      toValue: 0.88,
      useNativeDriver: true,
      tension: 200,
      friction: 10,
    }).start();

    props.onPressIn?.(ev);
  };

  const handlePressOut = (ev: any) => {
    // Bounce back
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 120,
      friction: 8,
    }).start();

    props.onPressOut?.(ev);
  };

  return (
    <Animated.View style={{ flex: 1, alignItems: "center", justifyContent: "center", overflow: "visible", transform: [{ scale: scaleAnim }] }}>
      <PlatformPressable
        {...props}
        style={[props.style, { flex: 1, alignItems: "center", justifyContent: "center" }]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        android_ripple={null} // matikan default ripple Android, kita pakai scale saja
      />
    </Animated.View>
  );
}
