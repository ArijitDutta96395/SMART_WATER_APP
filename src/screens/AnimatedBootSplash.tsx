import React, { useState } from "react";
import { Animated, StyleSheet, Text } from "react-native";
import BootSplash from "react-native-bootsplash";
import LinearGradient from "react-native-linear-gradient";

type Props = { onEnd: () => void };

export default function AnimatedBootSplash({ onEnd }: Props) {
  const [opacity] = useState(() => new Animated.Value(1));
  const [scale] = useState(() => new Animated.Value(1));
  const [textOpacity] = useState(() => new Animated.Value(1));
  const [textScale] = useState(() => new Animated.Value(1));

  const { container, logo } = BootSplash.useHideAnimation({
    manifest: require("../../assets/bootsplash/manifest.json"),
    logo: require("../../assets/bootsplash/logo.png"),
    animate: () => {
      Animated.sequence([
        // Hold splash for 5s before animation starts
        Animated.delay(5000),

        // Animate logo + text together
        Animated.parallel([
          Animated.timing(scale, {
            toValue: 1.4, // logo grows
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(textScale, {
            toValue: 1.2, // text grows slightly
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 800,
            delay: 200,
            useNativeDriver: true,
          }),
          Animated.timing(textOpacity, {
            toValue: 0,
            duration: 800,
            delay: 200,
            useNativeDriver: true,
          }),
        ]),
      ]).start(onEnd);
    },
  });

  return (
    <Animated.View
      {...container}
      style={[
        container.style,
        { opacity, justifyContent: "center", alignItems: "center" }, // ensure centering
      ]}
    >
      {/* White gradient overlay */}
      <LinearGradient
        colors={[
          "rgba(255,255,255,1)",
          "rgba(255,255,255,0.7)",
          "rgba(255,255,255,0)",
        ]}
        style={StyleSheet.absoluteFill}
      />

      {/* Logo */}
      <Animated.Image
        {...logo}
        style={[
          logo.style,
          {
            transform: [{ scale }],
            width: 180,
            height: 180,
            resizeMode: "contain",
          },
        ]}
      />

      {/* Motivational Text */}
      <Animated.Text
        style={[
          styles.splashText,
          {
            opacity: textOpacity,
            transform: [{ scale: textScale }],
          },
        ]}
      >
        Save Water💧
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  splashText: {
    fontSize: 22,
    fontWeight: "600",
    color: "#007AFF",
    textAlign: "center",
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
});
