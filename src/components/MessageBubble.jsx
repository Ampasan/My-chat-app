import React from "react";
import { View, Text, StyleSheet, Image, Dimensions } from "react-native";
import UserAvatar from "./UserAvatar";
import { COLORS, SPACING, SHADOWS } from "../constants/theme";

const { width } = Dimensions.get("window");

export default function MessageBubble({ item, isMyMessage }) {
  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  };

  const displaySenderName = () => {
    if (!item.senderName) return "Teman";
    if (item.senderName.includes("@")) {
      return item.senderName.split("@")[0];
    }
    return item.senderName;
  };

  return (
    <View
      style={[
        styles.container,
        isMyMessage ? styles.myContainer : styles.otherContainer,
      ]}
    >
      {!isMyMessage ? (
        <>
          <UserAvatar
            name={item.senderName}
            photoURL={item.senderPhotoURL}
            size={36}
            style={styles.messageAvatar}
          />
          <View style={styles.messageContentColumn}>
            <Text style={styles.senderName}>{displaySenderName()}</Text>
            <View style={styles.otherBubbleRow}>
              <View style={[styles.bubble, styles.otherBubble]}>
                {item.imageUrl && (
                  <Image
                    source={{ uri: item.imageUrl }}
                    style={styles.image}
                    resizeMode="cover"
                  />
                )}

                {item.text ? (
                  <Text style={[styles.messageText, styles.otherText]}>
                    {item.text}
                  </Text>
                ) : null}
              </View>

              <Text style={styles.timeText}>{formatTime(item.timestamp)}</Text>
            </View>
          </View>
        </>
      ) : (
        <View style={isMyMessage ? styles.myBubbleRow : styles.otherBubbleRow}>
          <View
            style={[
              styles.bubble,
              isMyMessage ? styles.myBubble : styles.otherBubble,
            ]}
          >
            {item.imageUrl && (
              <Image
                source={{ uri: item.imageUrl }}
                style={styles.image}
                resizeMode="cover"
              />
            )}

            {item.text ? (
              <Text
                style={[
                  styles.messageText,
                  isMyMessage ? styles.myText : styles.otherText,
                ]}
              >
                {item.text}
              </Text>
            ) : null}
          </View>

          <Text style={styles.timeText}>{formatTime(item.timestamp)}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 6,
    paddingHorizontal: SPACING.md,
    maxWidth: "85%",
  },
  myContainer: {
    alignSelf: "flex-end",
  },
  otherContainer: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "flex-start",
  },
  senderName: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
    marginLeft: 4,
  },
  myBubbleRow: {
    flexDirection: "row-reverse",
    alignItems: "flex-end",
  },
  otherBubbleRow: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  bubble: {
    borderRadius: 16,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    ...SHADOWS.small,
  },
  myBubble: {
    backgroundColor: COLORS.primary,
    borderTopRightRadius: 2,
  },
  otherBubble: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 2,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  myText: {
    color: COLORS.secondary,
  },
  otherText: {
    color: COLORS.textPrimary,
  },
  image: {
    width: width * 0.55,
    height: width * 0.45,
    borderRadius: 8,
    marginBottom: 4,
  },
  timeText: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginHorizontal: 5,
    marginBottom: 2,
  },
  messageAvatar: {
    marginRight: 8,
    marginTop: 2,
  },
  messageContentColumn: {
    flexDirection: "column",
    alignItems: "flex-start",
    flexShrink: 1,
  },
});
