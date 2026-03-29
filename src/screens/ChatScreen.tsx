import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { useModel } from '../hooks/useModel';
import { useChat } from '../hooks/useChat';
import { clearModelPath } from '../utils/modelStorage';
import type { Message, RootStackParamList } from '../types';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Chat'>;
  route: RouteProp<RootStackParamList, 'Chat'>;
};

export function ChatScreen({ navigation, route }: Props) {
  const { modelPath } = route.params;
  const { status, error, context } = useModel(modelPath);
  const { messages, isGenerating, sendMessage, stopGeneration } = useChat(context);
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);

  const handleSend = useCallback(() => {
    const text = inputText.trim();
    if (!text || isGenerating) return;
    setInputText('');
    sendMessage(text);
  }, [inputText, isGenerating, sendMessage]);

  const handleReDownload = useCallback(async () => {
    await clearModelPath();
    navigation.replace('Download');
  }, [navigation]);

  if (status === 'error') {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.button} onPress={handleReDownload}>
          <Text style={styles.buttonText}>Re-download Model</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
      >
        {status === 'loading' && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" />
            <Text style={styles.loadingText}>Loading model...</Text>
          </View>
        )}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          renderItem={({ item }) => <MessageBubble message={item} />}
        />

        {isGenerating && messages.at(-1)?.content === '' && (
          <Text style={styles.thinkingText}>Qwen is thinking...</Text>
        )}

        <View style={styles.inputRow}>
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Message..."
            placeholderTextColor="#aaa"
            multiline
            editable={!isGenerating && status === 'ready'}
            onSubmitEditing={handleSend}
          />
          {isGenerating ? (
            <TouchableOpacity style={[styles.sendButton, styles.stopButton]} onPress={stopGeneration}>
              <Text style={styles.sendButtonText}>Stop</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
              onPress={handleSend}
              disabled={!inputText.trim()}
            >
              <Text style={styles.sendButtonText}>Send</Text>
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';
  return (
    <View style={[styles.bubbleRow, isUser ? styles.bubbleRowUser : styles.bubbleRowAssistant]}>
      <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAssistant]}>
        <Text style={isUser ? styles.bubbleTextUser : styles.bubbleTextAssistant}>
          {message.content}
          {message.isStreaming ? '▌' : ''}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  container: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  loadingText: { marginTop: 12, fontSize: 16, color: '#555' },
  errorText: { color: '#c00', textAlign: 'center', marginBottom: 16, fontSize: 14 },
  button: { backgroundColor: '#1a1a1a', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  messageList: { padding: 16, paddingBottom: 8 },
  thinkingText: { paddingHorizontal: 16, paddingBottom: 4, color: '#888', fontStyle: 'italic', fontSize: 13 },
  inputRow: { flexDirection: 'row', padding: 12, borderTopWidth: 1, borderTopColor: '#eee', gap: 8, alignItems: 'flex-end' },
  textInput: { flex: 1, borderWidth: 1, borderColor: '#ddd', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, maxHeight: 120 },
  sendButton: { backgroundColor: '#1a1a1a', borderRadius: 20, paddingHorizontal: 18, paddingVertical: 10 },
  sendButtonDisabled: { backgroundColor: '#ccc' },
  stopButton: { backgroundColor: '#c00' },
  sendButtonText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  loadingOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  bubbleRow: { marginVertical: 4 },
  bubbleRowUser: { alignItems: 'flex-end' },
  bubbleRowAssistant: { alignItems: 'flex-start' },
  bubble: { maxWidth: '80%', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
  bubbleUser: { backgroundColor: '#1a1a1a' },
  bubbleAssistant: { backgroundColor: '#f0f0f0' },
  bubbleTextUser: { color: '#fff', fontSize: 15 },
  bubbleTextAssistant: { color: '#1a1a1a', fontSize: 15 },
});
