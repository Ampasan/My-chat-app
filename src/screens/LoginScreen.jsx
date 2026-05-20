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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../contexts/AuthContext";
import { globalStyles } from "../constants/globalStyles";
import { COLORS, SPACING, FONTS } from "../constants/theme";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setErrorMsg("Email dan Password tidak boleh kosong");
      return;
    }
    setErrorMsg("");
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      console.error(err);
      setErrorMsg("Email atau Password salah!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: COLORS.primary }}
      edges={["top", "bottom", "left", "right"]}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={[
          globalStyles.screenContainer,
          { backgroundColor: COLORS.primary },
        ]}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center",
            paddingHorizontal: 20,
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ alignItems: "center" }}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoText}>talk</Text>
            </View>

            <Text style={[globalStyles.title, { color: COLORS.secondary }]}>
              Selamat Datang di KakaoTalk
            </Text>
            <Text
              style={[
                globalStyles.subtitle,
                { color: COLORS.accent, marginBottom: 24 },
              ]}
            >
              Masuk untuk terhubung dengan teman-teman Anda
            </Text>

            {errorMsg ? (
              <Text style={globalStyles.errorText}>{errorMsg}</Text>
            ) : null}

            <View style={globalStyles.inputGroup}>
              <TextInput
                style={globalStyles.input}
                placeholder="Email"
                placeholderTextColor={COLORS.placeholder}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Kata Sandi (Password)"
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
              style={globalStyles.secondaryButton}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.primary} />
              ) : (
                <Text style={globalStyles.secondaryButtonText}>Masuk</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={globalStyles.link}
              onPress={() => navigation.navigate("Register")}
            >
              <Text
                style={[globalStyles.linkText, { color: COLORS.secondary }]}
              >
                Belum punya akun?{" "}
                <Text style={globalStyles.linkHighlight}>Daftar Sekarang</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  logoContainer: {
    width: 90,
    height: 90,
    borderRadius: 30,
    backgroundColor: COLORS.secondary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 5,
  },
  logoText: {
    fontSize: 32,
    fontWeight: "900",
    color: COLORS.primary,
    fontStyle: "italic",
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
    paddingRight: 50,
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
