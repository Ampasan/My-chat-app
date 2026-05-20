import { useState, useEffect } from "react";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";
import { registerForPushNotifications } from "../utils/notifications";

export function useUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user: currentUser } = useAuth();

  useEffect(() => {
    if (currentUser) {
      registerForPushNotifications()
        .then((token) => {
          if (token) {
            console.log(
              "Push token successfully bound to user document:",
              token,
            );
          }
        })
        .catch((err) =>
          console.warn("Error registering push notifications:", err),
        );
    }
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;

    const q = query(collection(db, "users"), orderBy("name", "asc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const mapped = snapshot.docs.map((doc) => {
          const data = { id: doc.id, ...doc.data() };
          console.log(`User: ${data.name}, photoURL:`, data.photoURL);
          return data;
        });

        const userList =
          mapped.length > 1
            ? mapped.filter((u) => u.id !== currentUser?.uid)
            : mapped;

        setUsers(userList);
        setLoading(false);
      },
      (error) => {
        console.warn("Error reading users list:", error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [currentUser]);

  return {
    users,
    loading,
  };
}
