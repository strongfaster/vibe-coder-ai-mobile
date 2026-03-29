import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';
import { File } from 'expo-file-system';
import { DownloadScreen } from './src/screens/DownloadScreen';
import { ChatScreen } from './src/screens/ChatScreen';
import { getModelPath, clearModelPath } from './src/utils/modelStorage';
import type { RootStackParamList } from './src/types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [initialRoute, setInitialRoute] = useState<'Download' | 'Chat' | null>(null);
  const [savedModelPath, setSavedModelPath] = useState<string | null>(null);

  useEffect(() => {
    getModelPath().then(async (path) => {
      if (path) {
        if (new File(path).exists) {
          setSavedModelPath(path);
          setInitialRoute('Chat');
          return;
        // File was deleted — clear stale path and route to Download
        } else {
          await clearModelPath();
        }
      }
      setInitialRoute('Download');
    });
  }, []);

  if (!initialRoute) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Download" component={DownloadScreen} />
        <Stack.Screen
          name="Chat"
          component={ChatScreen}
          initialParams={savedModelPath ? { modelPath: savedModelPath } : undefined}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
