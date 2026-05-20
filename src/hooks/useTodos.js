import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";

export function useTodos() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, "todos"), where("userId", "==", user.uid));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        items.sort((a, b) => {
          const timeA = a.timestamp?.toMillis
            ? a.timestamp.toMillis()
            : Date.now();
          const timeB = b.timestamp?.toMillis
            ? b.timestamp.toMillis()
            : Date.now();
          return timeB - timeA;
        });

        setTodos(items);
        setLoading(false);
      },
      (error) => {
        console.warn("Error reading todos:", error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [user]);

  const addTodo = async (title) => {
    if (!user || !title.trim()) return;
    try {
      await addDoc(collection(db, "todos"), {
        title: title.trim(),
        completed: false,
        userId: user.uid,
        timestamp: serverTimestamp(),
      });
    } catch (error) {
      console.warn("Error adding todo:", error);
    }
  };

  const toggleTodo = async (todoId, completedStatus) => {
    try {
      await updateDoc(doc(db, "todos", todoId), {
        completed: completedStatus,
      });
    } catch (error) {
      console.warn("Error updating todo:", error);
    }
  };

  const deleteTodo = async (todoId) => {
    try {
      await deleteDoc(doc(db, "todos", todoId));
    } catch (error) {
      console.warn("Error deleting todo:", error);
    }
  };

  return {
    todos,
    loading,
    addTodo,
    toggleTodo,
    deleteTodo,
  };
}
