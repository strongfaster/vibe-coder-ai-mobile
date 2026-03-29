import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MODEL_DOWNLOAD_URL, MODEL_FILENAME, MODEL_EXPECTED_SIZE_BYTES, MODEL_SIZE_TOLERANCE_BYTES } from '../constants/model';
import { setModelPath } from '../utils/modelStorage';
import type { RootStackParamList } from '../types';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Download'>;
};

export function DownloadScreen({ navigation }: Props) {
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState(0); // 0–1
  const [speedMBs, setSpeedMBs] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const destPath = useMemo(
    () => `${FileSystem.documentDirectory}${MODEL_FILENAME}`,
    []
  );

  const handleDownload = useCallback(async () => {
    setDownloading(true);
    setError(null);
    setProgress(0);

    try {
      // Clean up any partial file from a previous attempt
      const existing = await FileSystem.getInfoAsync(destPath);
      if (existing.exists) {
        await FileSystem.deleteAsync(destPath, { idempotent: true });
      }

      let lastBytes = 0;
      let lastTime = Date.now();

      const downloadResumable = FileSystem.createDownloadResumable(
        MODEL_DOWNLOAD_URL,
        destPath,
        {},
        (downloadProgress: FileSystem.DownloadProgressData) => {
          const { totalBytesWritten, totalBytesExpectedToWrite } = downloadProgress;
          if (totalBytesExpectedToWrite > 0) {
            setProgress(totalBytesWritten / totalBytesExpectedToWrite);
          }
          const now = Date.now();
          const elapsed = (now - lastTime) / 1000;
          if (elapsed > 0.5) {
            const bytesDiff = totalBytesWritten - lastBytes;
            setSpeedMBs(bytesDiff / elapsed / (1024 * 1024));
            lastBytes = totalBytesWritten;
            lastTime = now;
          }
        }
      );

      const result = await downloadResumable.downloadAsync();
      if (!result || result.status !== 200) {
        throw new Error('Download failed — bad status');
      }

      // Verify file size
      const info = await FileSystem.getInfoAsync(destPath, { size: true });
      if (!info.exists || !('size' in info)) throw new Error('File not found after download');

      const sizeDiff = Math.abs((info as any).size - MODEL_EXPECTED_SIZE_BYTES);
      if (sizeDiff > MODEL_SIZE_TOLERANCE_BYTES) {
        await FileSystem.deleteAsync(destPath, { idempotent: true });
        throw new Error('Downloaded file is corrupt or invalid (size mismatch). Please retry.');
      }

      // Persist path and navigate
      await setModelPath(destPath);
      setDownloading(false);
      navigation.replace('Chat', { modelPath: destPath });
    } catch (err: any) {
      setError(err.message ?? 'An error occurred. Please try again.');
      setDownloading(false);
    }
  }, [navigation]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Qwen Chat</Text>
      <Text style={styles.subtitle}>On-device AI — no internet needed after setup</Text>

      <View style={styles.modelInfo}>
        <Text style={styles.modelName}>Qwen2.5-0.5B-Instruct (Q4_K_M)</Text>
        <Text style={styles.modelSize}>~469MB</Text>
      </View>

      {!downloading && !error && (
        <TouchableOpacity style={styles.button} onPress={handleDownload}>
          <Text style={styles.buttonText}>Download Model</Text>
        </TouchableOpacity>
      )}

      {downloading && (
        <View style={styles.progressContainer}>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${Math.round(progress * 100)}%` }]} />
          </View>
          <Text style={styles.progressText}>
            {Math.round(progress * 100)}% · {speedMBs.toFixed(1)} MB/s
          </Text>
          <ActivityIndicator style={{ marginTop: 8 }} />
        </View>
      )}

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.button} onPress={handleDownload}>
            <Text style={styles.buttonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  title: { fontSize: 26, fontWeight: '700', marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#666', marginBottom: 32, textAlign: 'center' },
  modelInfo: { alignItems: 'center', marginBottom: 32 },
  modelName: { fontSize: 16, fontWeight: '600' },
  modelSize: { fontSize: 14, color: '#888', marginTop: 4 },
  button: { backgroundColor: '#1a1a1a', paddingHorizontal: 32, paddingVertical: 14, borderRadius: 10 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  progressContainer: { width: '100%', alignItems: 'center' },
  progressBarBg: { width: '100%', height: 8, backgroundColor: '#e0e0e0', borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#1a1a1a', borderRadius: 4 },
  progressText: { marginTop: 8, fontSize: 14, color: '#555' },
  errorContainer: { alignItems: 'center', gap: 16 },
  errorText: { color: '#c00', textAlign: 'center', fontSize: 14 },
});
