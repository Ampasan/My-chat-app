import { useState, useEffect, useRef } from "react";
import {
  doc,
  setDoc,
  deleteDoc,
  collection,
  onSnapshot,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";

export function useTypingIndicator(currentUserId) {
  const [typingUsers, setTypingUsers] = useState([]);
  const typingTimeoutRef = useRef(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!currentUserId) return;

    const q = query(collection(db, "typing"), where("isTyping", "==", true));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const users = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          if (doc.id !== currentUserId) {
            users.push({
              id: doc.id,
              name: data.name || "Seseorang",
            });
          }
        });
        setTypingUsers(users);
      },
      (error) => {
        console.warn("Error reading typing status:", error);
      },
    );

    return () => {
      unsubscribe();
      stopTyping();
    };
  }, [currentUserId]);

  const setTyping = async () => {
    if (!currentUserId) return;
    const displayName =
      user?.displayName || user?.email?.split("@")[0] || "Teman Kakao";

    try {
      await setDoc(
        doc(db, "typing", currentUserId),
        {
          name: displayName,
          isTyping: true,
          lastActive: serverTimestamp(),
        },
        { merge: true },
      );

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      typingTimeoutRef.current = setTimeout(() => {
        stopTyping();
      }, 3500);
    } catch (error) {
      console.warn("Error setting typing status:", error);
    }
  };

  const stopTyping = async () => {
    if (!currentUserId) return;

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    try {
      await setDoc(
        doc(db, "typing", currentUserId),
        {
          isTyping: false,
          lastActive: serverTimestamp(),
        },
        { merge: true },
      );
    } catch (error) {
      console.warn("Error stopping typing status:", error);
    }
  };

  return {
    typingUsers,
    setTyping,
    stopTyping,
  };
}
