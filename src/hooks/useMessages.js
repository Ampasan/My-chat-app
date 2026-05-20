import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  limit,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";
import { sendPushNotification } from "../utils/notifications";

export function useMessages(partnerId) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user: currentUser } = useAuth();

  useEffect(() => {
    if (!currentUser || !partnerId) {
      setMessages([]);
      setLoading(false);
      return undefined;
    }

    const conversationId = [currentUser.uid, partnerId].sort().join("_");

    const q = query(
      collection(db, "messages"),
      where("conversationId", "==", conversationId),
      limit(100),
    );

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const msgs = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => {
            const aTs = a.timestamp?.toMillis
              ? a.timestamp.toMillis()
              : a.timestamp || 0;
            const bTs = b.timestamp?.toMillis
              ? b.timestamp.toMillis()
              : b.timestamp || 0;
            return aTs - bTs;
          });
        // Enrich messages with sender photoURL where possible
        (async () => {
          try {
            const senderIds = Array.from(
              new Set(msgs.map((m) => m.senderId).filter(Boolean)),
            );
            const photoMap = {};
            for (const sid of senderIds) {
              try {
                const userDoc = await getDoc(doc(db, "users", sid));
                if (userDoc.exists()) {
                  const ud = userDoc.data();
                  photoMap[sid] = ud.photoURL || null;
                } else {
                  photoMap[sid] = null;
                }
              } catch (e) {
                photoMap[sid] = null;
              }
            }

            const enriched = msgs.map((m) => ({
              ...m,
              senderPhotoURL: photoMap[m.senderId] || null,
            }));
            setMessages(enriched);
          } catch (err) {
            console.warn("Error enriching messages with photos:", err);
            setMessages(msgs);
          }
        })();
        setLoading(false);
      },
      (error) => {
        console.warn("Error reading messages real-time:", error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [currentUser?.uid, partnerId]);

  const notifyOthers = async (messageText) => {
    if (!currentUser || !partnerId) return;
    try {
      const q = query(
        collection(db, "users"),
        where("uid", "==", partnerId),
        limit(1),
      );
      const usersSnap = await getDocs(q);
      if (usersSnap.empty) {
        console.warn(
          "Recipient user not found for push notification:",
          partnerId,
        );
        return;
      }
      const userDoc = usersSnap.docs[0];
      const u = userDoc.data();
      if (!u.pushToken) {
        console.warn("Tidak ada push token untuk recipient:", partnerId);
        return;
      }
      sendPushNotification(
        u.pushToken,
        currentUser.displayName ||
          currentUser.email.split("@")[0] ||
          "Teman Kakao",
        messageText,
      ).catch((e) =>
        console.warn("Error sending push notification to user:", u.uid, e),
      );
    } catch (error) {
      console.warn("Failed to notify other users:", error);
    }
  };

  const sendMessage = async (text) => {
    if (!currentUser || !partnerId || !text.trim()) return;
    const trimmedText = text.trim();
    const senderName =
      currentUser.displayName || currentUser.email?.split("@")[0] || "Teman";

    try {
      const conversationId = [currentUser.uid, partnerId].sort().join("_");
      const docRef = await addDoc(collection(db, "messages"), {
        text: trimmedText,
        imageUrl: "",
        senderId: currentUser.uid,
        senderName,
        recipientId: partnerId,
        conversationId,
        timestamp: serverTimestamp(),
      });

      const localMsg = {
        id: docRef.id,
        text: trimmedText,
        imageUrl: "",
        senderId: currentUser.uid,
        senderName,
        recipientId: partnerId,
        conversationId,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, localMsg]);

      notifyOthers(trimmedText);
    } catch (error) {
      console.warn("Error sending text message:", error);
    }
  };

  const sendImageMessage = async (imageUrl) => {
    if (!currentUser || !partnerId || !imageUrl) return;
    const senderName =
      currentUser.displayName || currentUser.email?.split("@")[0] || "Teman";

    try {
      const conversationId = [currentUser.uid, partnerId].sort().join("_");
      const docRef = await addDoc(collection(db, "messages"), {
        text: "",
        imageUrl,
        senderId: currentUser.uid,
        senderName,
        recipientId: partnerId,
        conversationId,
        timestamp: serverTimestamp(),
      });

      const localMsg = {
        id: docRef.id,
        text: "",
        imageUrl,
        senderId: currentUser.uid,
        senderName,
        recipientId: partnerId,
        conversationId,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, localMsg]);

      notifyOthers("📷 Mengirim foto");
    } catch (error) {
      console.warn("Error sending image message:", error);
    }
  };

  return {
    messages,
    loading,
    sendMessage,
    sendImageMessage,
  };
}
