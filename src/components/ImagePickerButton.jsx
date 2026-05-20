import React, { useState } from "react";
import {
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { storage } from "../firebase/config";
import { COLORS } from "../constants/theme";

export default function ImagePickerButton({
  onUploadStart,
  onUploadProgress,
  onUploadComplete,
  onUploadError,
}) {
  const [uploading, setUploading] = useState(false);

  const pickAndUploadImage = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Izin Ditolak",
          "Izin galeri diperlukan untuk berbagi foto!",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (result.canceled) return;

      setUploading(true);
      if (onUploadStart) onUploadStart();

      const imageUri = result.assets[0].uri;

      const response = await fetch(imageUri);
      const blob = await response.blob();

      const filename = `chat_images/${Date.now()}.jpg`;
      const storageRef = ref(storage, filename);
      const metadata = { contentType: "image/jpeg" };

      const uploadTask = uploadBytesResumable(storageRef, blob, metadata);

      uploadTask.on(
        "state_changed",
        (snapshot) => {
          const progress =
            (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          if (onUploadProgress) onUploadProgress(progress);
        },
        (error) => {
          console.warn("Upload error:", error);
          setUploading(false);
          if (onUploadError) onUploadError(error);
          Alert.alert(
            "Upload Gagal",
            "Gagal mengunggah foto. Silakan coba lagi.",
          );
        },
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          setUploading(false);
          if (onUploadComplete) onUploadComplete(downloadURL);
        },
      );
    } catch (err) {
      console.warn("ImagePicker/Upload exception:", err);
      setUploading(false);
      if (onUploadError) onUploadError(err);
      Alert.alert("Error", "Terjadi kesalahan saat memilih foto.");
    }
  };

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={pickAndUploadImage}
      disabled={uploading}
    >
      {uploading ? (
        <ActivityIndicator size="small" color={COLORS.secondary} />
      ) : (
        <Ionicons name="add" size={24} color={COLORS.secondary} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.lightGray,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
});
