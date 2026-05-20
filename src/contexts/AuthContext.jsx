import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";
import { AppState } from "react-native";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { auth, db, storage } from "../firebase/config";
import { registerForPushNotifications } from "../utils/notifications";

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCachedUser = async () => {
      try {
        const cachedUser = await AsyncStorage.getItem("@user_session");
        if (cachedUser) {
          setUser(JSON.parse(cachedUser));
        }
      } catch (error) {
        console.warn("Failed to load cached user session:", error);
      }
    };
    loadCachedUser();
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userProfile = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          photoURL: firebaseUser.photoURL,
        };

        setUser(userProfile);
        await AsyncStorage.setItem(
          "@user_session",
          JSON.stringify(userProfile),
        );

        try {
          const userDocData = {
            uid: firebaseUser.uid,
            name: firebaseUser.displayName || firebaseUser.email.split("@")[0],
            email: firebaseUser.email,
            isOnline: true,
            lastActive: serverTimestamp(),
          };

          if (firebaseUser.photoURL) {
            userDocData.photoURL = firebaseUser.photoURL;
          }
          await setDoc(doc(db, "users", firebaseUser.uid), userDocData, {
            merge: true,
          });
          registerForPushNotifications().catch((registerError) =>
            console.warn(
              "Gagal mendaftarkan token notifikasi saat auth state berubah:",
              registerError,
            ),
          );
        } catch (err) {
          console.warn(
            "Error setting user document on auth state change:",
            err,
          );
        }
      } else {
        setUser(null);
        await AsyncStorage.removeItem("@user_session");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user?.uid) return;

    const uid = user.uid;

    const updateOnlineStatus = async (status) => {
      try {
        await setDoc(
          doc(db, "users", uid),
          {
            isOnline: status,
            lastActive: serverTimestamp(),
          },
          { merge: true },
        );
      } catch (err) {
        if (err.code !== "permission-denied") {
          console.log(
            "Ignored AppState online status update error:",
            err.message,
          );
        }
      }
    };

    const handleAppStateChange = (nextAppState) => {
      if (nextAppState === "active") {
        updateOnlineStatus(true);
      } else {
        updateOnlineStatus(false);
      }
    };

    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange,
    );

    updateOnlineStatus(true);

    return () => {
      subscription.remove();
      updateOnlineStatus(false);
    };
  }, [user?.uid]);

  const uploadAvatarImage = async (uid, imageUri) => {
    if (!imageUri) return null;
    try {
      const response = await fetch(imageUri);
      const blob = await response.blob();
      const fileRef = ref(storage, `profile_photos/${uid}`);
      const metadata = { contentType: "image/jpeg" };
      await uploadBytes(fileRef, blob, metadata);
      const downloadUrl = await getDownloadURL(fileRef);
      console.log("Avatar uploaded successfully, download URL:", downloadUrl);
      return downloadUrl;
    } catch (err) {
      console.warn(
        "Error uploading avatar to Firebase Storage:",
        err.code,
        err.message,
      );
      return null;
    }
  };

  const register = async (name, email, password, photoUri) => {
    try {
      const credential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const firebaseUser = credential.user;

      let photoURL = null;
      if (photoUri) {
        photoURL = await uploadAvatarImage(firebaseUser.uid, photoUri);
        console.log("Photo uploaded successfully:", photoURL);
      }

      await updateProfile(firebaseUser, {
        displayName: name,
        photoURL: photoURL,
      });

      const userDocRef = doc(db, "users", firebaseUser.uid);
      const userData = {
        uid: firebaseUser.uid,
        name: name,
        email: email,
        photoURL: photoURL,
        isOnline: true,
        lastActive: serverTimestamp(),
      };
      await setDoc(userDocRef, userData);
      console.log("User data saved to Firestore:", userData);

      registerForPushNotifications().catch((registerError) =>
        console.warn(
          "Gagal mendaftarkan token notifikasi setelah registrasi:",
          registerError,
        ),
      );

      const cachedProfile = {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: name,
        photoURL: photoURL,
      };
      setUser(cachedProfile);
      await AsyncStorage.setItem(
        "@user_session",
        JSON.stringify(cachedProfile),
      );

      return firebaseUser;
    } catch (error) {
      console.warn("Register Error:", error);
      throw error;
    }
  };

  const login = async (email, password) => {
    try {
      const credential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const firebaseUser = credential.user;

      await updateDoc(doc(db, "users", firebaseUser.uid), {
        isOnline: true,
        lastActive: serverTimestamp(),
      });

      registerForPushNotifications().catch((registerError) =>
        console.warn(
          "Gagal mendaftarkan token notifikasi setelah login:",
          registerError,
        ),
      );

      const cachedProfile = {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName,
        photoURL: firebaseUser.photoURL,
      };
      setUser(cachedProfile);
      await AsyncStorage.setItem(
        "@user_session",
        JSON.stringify(cachedProfile),
      );

      return firebaseUser;
    } catch (error) {
      console.warn("Login Error:", error);
      throw error;
    }
  };

  const logout = async () => {
    if (user?.uid) {
      try {
        await setDoc(
          doc(db, "users", user.uid),
          {
            isOnline: false,
            lastActive: serverTimestamp(),
          },
          { merge: true },
        );
      } catch (err) {
        console.warn("Error updating offline status before logout:", err);
      }
    }
    try {
      await signOut(auth);
      setUser(null);
      await AsyncStorage.removeItem("@user_session");
    } catch (error) {
      console.warn("Logout Error:", error);
      throw error;
    }
  };

  const updateUserProfile = async (updates) => {
    if (!auth.currentUser) return;
    try {
      const firebaseUser = auth.currentUser;

      let photoURL = updates.photoURL;
      if (updates.photoUri) {
        photoURL = await uploadAvatarImage(firebaseUser.uid, updates.photoUri);
        if (!photoURL) {
          throw new Error(
            "Gagal mengunggah foto. Server menolak izin akses (Storage Rules).",
          );
        }
      }

      await updateProfile(firebaseUser, {
        displayName: updates.displayName || firebaseUser.displayName,
        photoURL: photoURL || firebaseUser.photoURL,
      });

      const userRef = doc(db, "users", firebaseUser.uid);
      const fsUpdates = {};
      if (updates.displayName || firebaseUser.displayName)
        fsUpdates.name = updates.displayName || firebaseUser.displayName;
      if (photoURL || firebaseUser.photoURL)
        fsUpdates.photoURL = photoURL || firebaseUser.photoURL;

      await setDoc(userRef, fsUpdates, { merge: true });

      const updatedUser = {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: updates.displayName || firebaseUser.displayName,
        photoURL: photoURL || firebaseUser.photoURL,
      };
      setUser(updatedUser);
      await AsyncStorage.setItem("@user_session", JSON.stringify(updatedUser));
    } catch (error) {
      console.warn("Update profile error:", error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
