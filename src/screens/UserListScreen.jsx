import React, { useState, useLayoutEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../contexts/AuthContext";
import { useUsers } from "../hooks/useUsers";
import UserAvatar from "../components/UserAvatar";
import { globalStyles } from "../constants/globalStyles";
import { COLORS, SPACING, FONTS, SHADOWS } from "../constants/theme";

export default function UserListScreen({ navigation }) {
  const [loading, setLoading] = useState(false);
  const { user: currentUser, logout, updateUserProfile } = useAuth();

  const { users, loading: usersLoading } = useUsers();

  const handleUpdateAvatar = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Izin Ditolak",
          "Izin galeri diperlukan untuk memperbarui foto profil!",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (result.canceled) return;

      setLoading(true);
      const selectedUri = result.assets[0].uri;

      await updateUserProfile({ photoUri: selectedUri });
      Alert.alert("Sukses", "Foto profil Anda berhasil diperbarui!");
    } catch (err) {
      console.warn("Failed to update avatar:", err);
      Alert.alert("Error", "Gagal memperbarui foto profil. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={globalStyles.row}>
          <TouchableOpacity
            style={globalStyles.grayButton}
            onPress={() => navigation.navigate("Todo")}
          >
            <Text style={globalStyles.grayButtonText}>Todo</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              globalStyles.grayButton,
              { backgroundColor: COLORS.darkGray, marginLeft: SPACING.sm },
            ]}
            onPress={logout}
          >
            <Text style={globalStyles.grayButtonText}>Keluar</Text>
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, logout]);

  const renderUserItem = ({ item }) => {
    console.log("Rendering user:", item.name, "photoURL:", item.photoURL);
    return (
      <TouchableOpacity
        style={styles.userCard}
        onPress={() =>
          navigation.navigate("Chat", {
            userId: item.id,
            userName: item.name || item.email,
            userPhoto: item.photoURL || null,
          })
        }
      >
        <UserAvatar
          name={item.name}
          photoURL={item.photoURL}
          isOnline={item.isOnline}
          size={52}
        />
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.name || "Teman Kakao"}</Text>
          <Text style={styles.userEmail} numberOfLines={1}>
            {item.email}
          </Text>
        </View>
        <View style={styles.statusContainer}>
          <Text
            style={[
              styles.statusText,
              item.isOnline ? styles.onlineText : styles.offlineText,
            ]}
          >
            {item.isOnline ? "Online" : "Offline"}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (usersLoading || loading) {
    return (
      <SafeAreaView
        style={{ flex: 1, backgroundColor: COLORS.background || "#FFFFFF" }}
        edges={["bottom", "left", "right"]}
      >
        <View style={globalStyles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: COLORS.background || "#FFFFFF" }}
      edges={["bottom", "left", "right"]}
    >
      <View style={globalStyles.whiteContainer}>
        <View style={styles.welcomeBar}>
          <TouchableOpacity
            style={styles.myAvatarWrapper}
            onPress={handleUpdateAvatar}
          >
            <UserAvatar
              name={currentUser?.displayName}
              photoURL={currentUser?.photoURL}
              isOnline={true}
              size={56}
            />
            <View style={styles.myAvatarEditBadge}>
              <Ionicons name="pencil" size={11} color={COLORS.secondary} />
            </View>
          </TouchableOpacity>
          <View style={styles.welcomeTextContainer}>
            <Text style={styles.welcomeTitle}>
              Halo, {currentUser?.displayName || "Teman"}
            </Text>
            <Text style={styles.welcomeSubtitle}>
              Pilih teman untuk mulai mengobrol. Ketuk foto Anda untuk
              mengubahnya.
            </Text>
          </View>
        </View>

        {users.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              Belum ada pengguna lain terdaftar.
            </Text>
          </View>
        ) : (
          <FlatList
            data={users}
            keyExtractor={(item) => item.id}
            renderItem={renderUserItem}
            contentContainerStyle={styles.listContainer}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  welcomeBar: {
    padding: SPACING.lg,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: "row",
    alignItems: "center",
  },
  myAvatarWrapper: {
    position: "relative",
    marginRight: SPACING.md,
  },
  myAvatarEditBadge: {
    position: "absolute",
    bottom: -2,
    right: -2,
    backgroundColor: COLORS.primary,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: COLORS.card,
    ...SHADOWS.small,
  },
  myAvatarEditBadgeText: {
    fontSize: 10,
    fontWeight: FONTS.weights.bold,
    color: COLORS.secondary,
  },
  welcomeTextContainer: {
    flex: 1,
  },
  welcomeTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.secondary,
  },
  welcomeSubtitle: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  listContainer: {
    paddingVertical: SPACING.sm,
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.background,
  },
  userInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  userName: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.bold,
    color: COLORS.secondary,
  },
  userEmail: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statusContainer: {
    alignItems: "flex-end",
  },
  statusText: {
    fontSize: 11,
    fontWeight: FONTS.weights.bold,
  },
  onlineText: {
    color: COLORS.success,
  },
  offlineText: {
    color: COLORS.offline,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: SPACING.xxl,
  },
  emptyText: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
});
