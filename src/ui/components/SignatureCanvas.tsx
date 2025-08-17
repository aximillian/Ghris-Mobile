import RNFS from 'react-native-fs';
import React, { useRef } from 'react';
import { Platform, PermissionsAndroid, Alert } from 'react-native';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import SignatureCapture from 'react-native-signature-capture';
import Toast from 'react-native-toast-message';
import { MediaStore } from '../../utils/MediaStore';
import { COLORS } from '../../constants/colors';

interface SignatureCanvasProps {
  onSave: (filePath: string) => void;
  onCancel: () => void;
}

const SignatureCanvas: React.FC<SignatureCanvasProps> = ({ onSave, onCancel }) => {
  const ref = useRef<any>();

  // Minta izin storage (Android 10 ke bawah)
  const requestStoragePermission = async () => {
    if (Platform.OS === 'android' && Platform.Version < 30) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true;
  };

  const handleSaveEvent = async (result: any) => {
    if (result && result.pathName) {
      try {
        const hasPermission = await requestStoragePermission();
        if (!hasPermission) {
          Alert.alert('Izin ditolak', 'Tidak dapat menyimpan gambar tanpa izin.');
          onSave('');
          return;
        }

        const fileName = `signature_${Date.now()}.png`;
        let destPath = result.pathName;

        if (Platform.OS === 'android' && Platform.Version >= 30) {
          // Android 11+ gunakan MediaStore
          destPath = await MediaStore(result.pathName, fileName);
        } else if (Platform.OS === 'android') {
          // Android 10 kebawah copy ke folder publik
          const publicDir = '/storage/emulated/0/Signature';
          destPath = `${publicDir}/${fileName}`;
          if (!(await RNFS.exists(publicDir))) {
            await RNFS.mkdir(publicDir);
          }
          await RNFS.copyFile(result.pathName, destPath);
        }

        // Trigger media scanner agar galeri mendeteksi file baru
        if (Platform.OS === 'android') {
          await RNFS.scanFile(destPath);
        }

        // Pastikan file benar-benar ada
        const exists = await RNFS.exists(destPath);
        if (!exists) {
          Toast.show({
            type: 'error',
            text1: 'Gagal',
            text2: 'Tanda tangan gagal disimpan ke galeri.',
          });
          onSave('');
          return;
        }

        Toast.show({
          type: 'success',
          text1: 'Berhasil',
          text2: `Tanda tangan disimpan di galeri.`,
        });
        onSave(destPath);
      } catch (err) {
        Toast.show({
          type: 'error',
          text1: 'Gagal',
          text2: 'Gagal menyalin tanda tangan ke galeri.',
        });
        onSave('');
      }
    } else {
      Toast.show({
        type: 'error',
        text1: 'Gagal',
        text2: 'Tanda tangan gagal disimpan.',
      });
      onSave('');
    }
  };

  const handleSave = () => {
    ref.current?.saveImage();
  };

  const handleReset = () => {
    ref.current?.resetImage();
  };

  return (
    <View style={styles.canvasBox}>
      <SignatureCapture
        style={{ flex: 1, height: 300 }}
        ref={ref}
        onSaveEvent={handleSaveEvent}
        saveImageFileInExtStorage={true}
        showNativeButtons={false}
        showTitleLabel={false}
        viewMode={'portrait'}
      />
      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.actionButton} onPress={handleReset}>
          <Text style={styles.actionText}>Ulangi</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={handleSave}>
          <Text style={styles.actionText}>Simpan</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
          <Text style={styles.cancelText}>Batal</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  canvasBox: {
    width: '100%',
    height: 350,
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    marginBottom: 12,
    position: 'relative',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    padding: 12,
    gap: 8,
    backgroundColor: '#fff',
  },
  actionButton: {
    backgroundColor: '#264295',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 18,
    marginRight: 8,
  },
  actionText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  cancelButton: {
    backgroundColor: COLORS.errorColor,
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 18,
  },
  cancelText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
});

export default SignatureCanvas;