import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import TodoItem from "../components/TodoItem";
import TodoInputRow from "../components/TodoInputRow";
import { useTodos } from "../hooks/useTodos";
import { globalStyles } from "../constants/globalStyles";
import { COLORS, SPACING } from "../constants/theme";

export default function TodoScreen() {
  const [taskTitle, setTaskTitle] = useState("");

  const { todos, loading, addTodo, toggleTodo, deleteTodo } = useTodos();

  const handleAdd = () => {
    if (!taskTitle.trim()) return;
    addTodo(taskTitle);
    setTaskTitle("");
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: COLORS.background || "#FFFFFF" }}
      edges={["bottom", "left", "right"]}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
        style={globalStyles.screenContainer}
      >
        <TodoInputRow
          value={taskTitle}
          onChangeText={setTaskTitle}
          onSubmit={handleAdd}
        />

        {loading ? (
          <View style={globalStyles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Mengambil data tugas...</Text>
          </View>
        ) : todos.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              Tugas Anda kosong. Mulailah menambahkan tugas baru!
            </Text>
          </View>
        ) : (
          <FlatList
            data={todos}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TodoItem
                item={item}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
              />
            )}
            contentContainerStyle={styles.listContent}
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: SPACING.xxl,
  },
  emptyText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  listContent: {
    paddingVertical: 10,
  },
});
