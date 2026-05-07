import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

export default function GalleryScreen() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'denied' | 'cancelled'>('idle');

  async function pickImage() {
    setStatus('loading');

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setStatus('denied');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.9,
    });

    if (result.canceled || !result.assets[0]?.uri) {
      setStatus('cancelled');
      return;
    }

    router.replace({ pathname: '/result', params: { imageUri: result.assets[0].uri } });
  }

  useEffect(() => {
    pickImage();
  }, []);

  if (status === 'loading' || status === 'idle') {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color="#2b78c2" />
        <Text style={styles.message}>Abrindo sua galeria...</Text>
      </View>
    );
  }

  return (
    <View style={styles.centered}>
      <Text style={styles.title}>{status === 'denied' ? 'Permissão da galeria' : 'Seleção cancelada'}</Text>
      <Text style={styles.message}>
        {status === 'denied'
          ? 'Autorize o acesso às fotos para escolher uma imagem do céu.'
          : 'Escolha uma imagem quando quiser tentar novamente.'}
      </Text>
      <Pressable style={styles.button} onPress={pickImage}>
        <Text style={styles.buttonText}>Tentar novamente</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    alignItems: 'center',
    backgroundColor: '#f7fbff',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    color: '#17324d',
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 10,
    textAlign: 'center',
  },
  message: {
    color: '#5b7187',
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 22,
    marginTop: 12,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#2b78c2',
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
});
