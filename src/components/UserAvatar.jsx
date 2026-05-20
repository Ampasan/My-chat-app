import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { COLORS, FONTS } from "../constants/theme";

export default function UserAvatar({ name, size = 48, photoURL, isOnline, style }) {
  const initial = name ? name.charAt(0).toUpperCase() : "?";
  
  // Validate that photoURL is a valid image URL string
  const hasPhoto = typeof photoURL === "string" && 
    photoURL.trim().length > 0 && 
    (photoURL.startsWith("http://") || 
     photoURL.startsWith("https://") || 
     photoURL.startsWith("file://") || 
     photoURL.startsWith("data:"));

  console.log("UserAvatar rendered with:", { name, photoURL, hasPhoto, size });

  return (
    <View style={[styles.container, { width: size, height: size }, style]}>
      {hasPhoto ? (
        <Image
          source={{ uri: photoURL }}
          style={[
            styles.avatar,
            { width: size, height: size, borderRadius: size / 2 },
          ]}
        />
      ) : (
        <View
          style={[
            styles.placeholder,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: COLORS.darkGray,
            },
          ]}
        >
          <Text style={[styles.placeholderText, { fontSize: size * 0.4 }]}>
            {initial}
          </Text>
        </View>
      )}

      {isOnline && (
        <View
          style={[
            styles.onlineBadge,
            {
              width: size * 0.28,
              height: size * 0.28,
              borderRadius: (size * 0.28) / 2,
              bottom: 0,
              right: 0,
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
  },
  avatar: {
    resizeMode: "cover",
  },
  placeholder: {
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: {
    color: COLORS.secondary,
    fontWeight: FONTS.weights.bold,
  },
  onlineBadge: {
    position: "absolute",
    backgroundColor: COLORS.success,
    borderWidth: 2,
    borderColor: COLORS.card,
  },
});
