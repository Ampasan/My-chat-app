import React from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
} from "react-native";
import ImagePickerButton from "./ImagePickerButton";
import { COLORS, SPACING, FONTS } from "../constants/theme";

function ChatInputRow(
  {
    value,
    onChangeText,
    onSubmit,
    onUploadStart,
    onUploadProgress,
    onUploadComplete,
    onUploadError,
  },
  ref,
) {
  return (
    <View style={styles.inputRow}>
      <ImagePickerButton
        onUploadStart={onUploadStart}
        onUploadProgress={onUploadProgress}
        onUploadComplete={onUploadComplete}
        onUploadError={onUploadError}
      />

      <TextInput
        ref={ref}
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder="Ketik pesan..."
        placeholderTextColor={COLORS.placeholder}
        onSubmitEditing={onSubmit}
      />

      <TouchableOpacity onPress={onSubmit} style={styles.sendBtn}>
        <Text style={styles.sendText}>Kirim</Text>
      </TouchableOpacity>
    </View>
  );
}

export default React.forwardRef(ChatInputRow);

const styles = StyleSheet.create({
  inputRow: {
    flexDirection: "row",
    padding: SPACING.sm,
    backgroundColor: COLORS.card,
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  input: {
    flex: 1,
    height: 40,
    backgroundColor: COLORS.lightGray,
    borderRadius: 20,
    paddingHorizontal: SPACING.lg,
    fontSize: 15,
    color: COLORS.secondary,
    marginRight: SPACING.sm,
  },
  sendBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  sendText: {
    color: COLORS.secondary,
    fontWeight: FONTS.weights.bold,
    fontSize: 14,
  },
});
