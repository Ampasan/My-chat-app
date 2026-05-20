import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { COLORS, SPACING } from "../constants/theme";

export default function TypingIndicator({ typingUsers = [] }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (typingUsers.length > 0) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [typingUsers.length]);

  if (typingUsers.length === 0) return null;

  const typingText =
    typingUsers.map((u) => u.name || "Seseorang").join(", ") +
    " sedang mengetik...";

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <View style={styles.bubble}>
        <Text style={styles.text}>{typingText}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: 6,
    alignSelf: "flex-start",
  },
  bubble: {
    backgroundColor: COLORS.lightGray,
    borderRadius: 14,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
  },
  text: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontStyle: "italic",
  },
});
