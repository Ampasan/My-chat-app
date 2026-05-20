import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import { doc, updateDoc } from "firebase/firestore";
import { db, auth } from "../firebase/config";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

const createAndroidNotificationChannel = async () => {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "Default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
      sound: "default",
    });
  }
};

export const registerForPushNotifications = async () => {
  if (!auth.currentUser) {
    console.warn(
      "Tidak ada pengguna yang sedang login untuk mendaftarkan token notifikasi.",
    );
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    alert("Notifikasi tidak diizinkan oleh pengguna");
    return null;
  }

  if (Platform.OS === "android") {
    await createAndroidNotificationChannel();
  }

  let tokenData;
  try {
    tokenData = await Notifications.getExpoPushTokenAsync();
  } catch (error) {
    console.warn("Gagal mengambil token push Expo:", error);
    return null;
  }

  if (!tokenData?.data) {
    console.warn("Respons token push Expo tidak berisi data:", tokenData);
    return null;
  }

  try {
    await updateDoc(
      doc(db, "users", auth.currentUser.uid),
      {
        pushToken: tokenData.data,
      },
      { merge: true },
    );
  } catch (error) {
    console.warn("Gagal menyimpan token push ke Firestore:", error);
  }

  return tokenData.data;
};

export const sendPushNotification = async (expoPushToken, title, body) => {
  try {
    const response = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: expoPushToken,
        sound: "default",
        title,
        body,
        data: { withSome: "data" },
      }),
    });

    const result = await response.json();
    if (!response.ok) {
      console.warn(
        "Gagal mengirim push notification:",
        response.status,
        result,
      );
    }
    return result;
  } catch (error) {
    console.warn("Error saat mengirim push notification:", error);
    throw error;
  }
};
