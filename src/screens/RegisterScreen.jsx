import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../contexts/AuthContext";
import { globalStyles } from "../constants/globalStyles";
import { COLORS, SPACING, FONTS } from "../constants/theme";

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [photoUri, setPhotoUri] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { register } = useAuth();

  const handlePickImage = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Izin Ditolak",
          "Kami memerlukan izin galeri untuk memilih foto profil Anda.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Error picking profile image:", error);
      Alert.alert("Error", "Gagal memilih foto.");
    }
  };

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      setErrorMsg("Semua bidang harus diisi!");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Kata sandi harus minimal 6 karakter");
      return;
    }

    setErrorMsg("");
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password, photoUri);
    } catch (err) {
      console.error(err);
      setErrorMsg(
        err.message || "Gagal mendaftar. Email mungkin sudah terdaftar.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: COLORS.background || "#FFFFFF" }}
      edges={["bottom", "left", "right"]}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={globalStyles.screenContainer}
      >
        <ScrollView contentContainerStyle={globalStyles.scrollContent}>
          <Text style={globalStyles.title}>Daftar Akun KakaoTalk</Text>
          <Text style={globalStyles.subtitle}>
            Buat profil Anda untuk mulai mengobrol
          </Text>

          <TouchableOpacity
            style={styles.avatarContainer}
            onPress={handlePickImage}
          >
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarPlaceholderText}>
                  {name ? name.charAt(0).toUpperCase() : "+"}
                </Text>
              </View>
            )}
            <View style={styles.cameraBadge}>
              <Ionicons name="camera" size={16} color={COLORS.secondary} />
            </View>
          </TouchableOpacity>
          <Text style={styles.avatarTip}>Sentuh untuk memilih foto profil</Text>

          {errorMsg ? (
            <Text style={globalStyles.errorText}>{errorMsg}</Text>
          ) : null}

          <View style={globalStyles.inputGroup}>
            <Text style={globalStyles.label}>Nama Lengkap</Text>
            <TextInput
              style={globalStyles.input}
              placeholder="Masukkan nama lengkap"
              placeholderTextColor={COLORS.placeholder}
              value={name}
              onChangeText={setName}
            />

            <Text style={globalStyles.label}>Alamat Email</Text>
            <TextInput
              style={globalStyles.input}
              placeholder="Masukkan email aktif"
              placeholderTextColor={COLORS.placeholder}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={globalStyles.label}>Kata Sandi (Min. 6 Karakter)</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Buat kata sandi"
                placeholderTextColor={COLORS.placeholder}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons
                  name={showPassword ? "eye-off" : "eye"}
                  size={22}
                  color={COLORS.secondary}
                />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={globalStyles.primaryButton}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.secondary} />
            ) : (
              <Text style={globalStyles.primaryButtonText}>
                Daftar Sekarang
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={globalStyles.link}
            onPress={() => navigation.navigate("Login")}
          >
            <Text style={globalStyles.linkText}>
              Sudah memiliki akun?{" "}
              <Text style={globalStyles.linkHighlight}>Masuk</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    position: "relative",
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    resizeMode: "cover",
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.darkGray,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DCDDDF",
  },
  avatarPlaceholderText: {
    fontSize: 36,
    fontWeight: "bold",
    color: COLORS.secondary,
  },
  cameraBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.primary,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 2,
  },
  avatarTip: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 24,
  },
  passwordContainer: {
    position: "relative",
    width: "100%",
    justifyContent: "center",
    marginBottom: SPACING.lg,
  },
  passwordInput: {
    width: "100%",
    height: 52,
    backgroundColor: COLORS.card,
    borderRadius: 8,
    paddingLeft: SPACING.lg,
    paddingRight: 50, // Space for eye button
    fontSize: FONTS.sizes.lg,
    color: COLORS.secondary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  eyeButton: {
    position: "absolute",
    right: SPACING.lg,
    height: "100%",
    justifyContent: "center",
  },
});
