import React, { useState, useEffect, useRef, useLayoutEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  FlatList,
  StyleSheet,
  Platform,
  ActivityIndicator,
  Text,
  Keyboard,
  KeyboardAvoidingView,
} from "react-native";
import { useAuth } from "../contexts/AuthContext";
import UserAvatar from "../components/UserAvatar";

import MessageBubble from "../components/MessageBubble";
import TypingIndicator from "../components/TypingIndicator";
import ChatInputRow from "../components/ChatInputRow";
import { useMessages } from "../hooks/useMessages";
import { useTypingIndicator } from "../hooks/useTypingIndicator";
import { globalStyles } from "../constants/globalStyles";
import { COLORS, SPACING, FONTS } from "../constants/theme";

export default function ChatScreen({ route, navigation }) {
  const [inputText, setInputText] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const flatListRef = useRef(null);
  const { user: currentUser } = useAuth();
  const inputRef = useRef(null);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  const partnerId = route?.params?.userId;
  const partnerName = route?.params?.userName;
  const partnerPhoto = route?.params?.userPhoto || null;

  // Set header to show partner avatar + name
  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: () => (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <UserAvatar name={partnerName} photoURL={partnerPhoto} size={40} />
          <Text style={{ marginLeft: 8, fontWeight: FONTS.weights.bold }}>
            {partnerName}
          </Text>
        </View>
      ),
    });
  }, [navigation, partnerName, partnerPhoto]);

  const { messages, loading, sendMessage, sendImageMessage } =
    useMessages(partnerId);
  const { typingUsers, setTyping, stopTyping } = useTypingIndicator(
    currentUser?.uid,
  );

  useEffect(() => {
    return () => {
      stopTyping();
    };
  }, []);

  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", () => {
      setIsKeyboardVisible(true);
    });
    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      setIsKeyboardVisible(false);
      try {
        inputRef.current?.blur();
      } catch (e) {}
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const handleInputChange = (text) => {
    setInputText(text);
    if (text.length > 0) {
      setTyping();
    } else {
      stopTyping();
    }
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    sendMessage(inputText);
    setInputText("");
    stopTyping();
  };

  const handleImageUploaded = (url) => {
    setIsUploading(false);
    setUploadProgress(0);
    sendImageMessage(url);
  };

  const renderMessage = ({ item }) => {
    const isMyMessage = item.senderId === currentUser?.uid;
    return <MessageBubble item={item} isMyMessage={isMyMessage} />;
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: COLORS.chatBg }}
      edges={["top", "bottom", "left", "right"]}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={"padding"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 80}
      >
        <View
          style={[
            globalStyles.screenContainer,
            { backgroundColor: COLORS.chatBg, flex: 1 },
          ]}
        >
          {loading ? (
            <View style={globalStyles.loadingContainer}>
              <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
          ) : (
            <FlatList
              ref={flatListRef}
              data={messages}
              keyExtractor={(item) => item.id}
              renderItem={renderMessage}
              contentContainerStyle={styles.listContent}
              onContentSizeChange={() =>
                flatListRef.current?.scrollToEnd({ animated: true })
              }
            />
          )}

          {isUploading && (
            <View style={styles.uploadProgressContainer}>
              <Text style={styles.uploadProgressText}>
                Mengunggah foto... {Math.round(uploadProgress)}%
              </Text>
            </View>
          )}

          <TypingIndicator typingUsers={typingUsers} />
        </View>

        <ChatInputRow
          value={inputText}
          onChangeText={handleInputChange}
          onSubmit={handleSend}
          ref={inputRef}
          onUploadStart={() => {
            setIsUploading(true);
            setUploadProgress(0);
          }}
          onUploadProgress={(progress) => setUploadProgress(progress)}
          onUploadComplete={handleImageUploaded}
          onUploadError={() => {
            setIsUploading(false);
            setUploadProgress(0);
          }}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  uploadProgressContainer: {
    backgroundColor: "rgba(60, 30, 30, 0.8)",
    paddingVertical: 6,
    alignItems: "center",
  },
  uploadProgressText: {
    color: COLORS.card,
    fontSize: 12,
    fontWeight: FONTS.weights.bold,
  },
});
