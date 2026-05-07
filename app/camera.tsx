import { CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

export default function CameraScreen() {
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [isTakingPhoto, setIsTakingPhoto] = useState(false);

  async function takePhoto() {
    if (!cameraRef.current || isTakingPhoto) {
      return;
    }

    try {
      setIsTakingPhoto(true);
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.85 });
      if (photo?.uri) {
        router.push({ pathname: '/result', params: { imageUri: photo.uri } });
      }
    } finally {
      setIsTakingPhoto(false);
    }
  }

  if (!permission) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color="#2b78c2" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.title}>Permissão da câmera</Text>
        <Text style={styles.message}>Autorize o acesso para fotografar o céu e analisar as nuvens.</Text>
        <Pressable style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Solicitar permissão</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing="back" />
      <View style={styles.footer}>
        <Pressable style={styles.shutterButton} onPress={takePhoto} disabled={isTakingPhoto}>
          <Text style={styles.shutterText}>{isTakingPhoto ? 'Capturando...' : 'Tirar foto'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0e1d2b',
  },
  camera: {
    flex: 1,
  },
  footer: {
    backgroundColor: '#f7fbff',
    padding: 20,
  },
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
  shutterButton: {
    alignItems: 'center',
    backgroundColor: '#2b78c2',
    borderRadius: 14,
    paddingVertical: 16,
  },
  shutterText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '800',
  },
});
