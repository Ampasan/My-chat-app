import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SPACING, FONTS, SHADOWS } from "../constants/theme";

export default function TodoItem({ item, onToggle, onDelete }) {
  const formatTodoTime = (timestamp) => {
    if (!timestamp) return "";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <View style={[styles.card, item.completed && styles.cardCompleted]}>
      <TouchableOpacity
        style={styles.checkboxContainer}
        onPress={() => onToggle(item.id, !item.completed)}
      >
        <View
          style={[styles.checkbox, item.completed && styles.checkboxChecked]}
        >
          {item.completed && (
            <Ionicons name="checkmark" size={14} color={COLORS.secondary} />
          )}
        </View>
      </TouchableOpacity>

      <View style={styles.textContainer}>
        <Text style={[styles.title, item.completed && styles.titleCompleted]}>
          {item.title}
        </Text>
        <Text style={styles.timeText}>{formatTodoTime(item.timestamp)}</Text>
      </View>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => onDelete(item.id)}
      >
        <Ionicons
          name={item.completed ? "checkmark-circle" : "close-circle"}
          size={26}
          color={item.completed ? COLORS.success || "#4CAF50" : "#FF4D4D"}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: SPACING.lg,
    marginVertical: 6,
    marginHorizontal: SPACING.lg,
    flexDirection: "row",
    alignItems: "center",
    ...SHADOWS.small,
  },
  cardCompleted: {
    backgroundColor: "#F8F9FA",
    opacity: 0.8,
  },
  checkboxContainer: {
    marginRight: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.secondary,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkmark: {
    color: COLORS.secondary,
    fontSize: 14,
    fontWeight: FONTS.weights.bold,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: FONTS.sizes.lg,
    fontWeight: "600",
    color: COLORS.secondary,
  },
  titleCompleted: {
    textDecorationLine: "line-through",
    color: COLORS.placeholder,
  },
  timeText: {
    fontSize: 11,
    color: COLORS.placeholder,
    marginTop: 4,
  },
  deleteButton: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    justifyContent: "center",
    alignItems: "center",
  },
});
