import {launchImageLibrary, launchCamera} from 'react-native-image-picker';
import PermissionService from '../services/PermissionService';

const imagePickerOptions = {
  mediaType: 'photo',
  includeBase64: false,
  maxHeight: 2000,
  maxWidth: 2000,
  quality: 0.8,
};

export const pickImageFromGallery = async () => {
  try {
    const hasPermission = await PermissionService.requestStoragePermission();
    if (!hasPermission) {
      throw new Error('Storage permission denied');
    }

    return new Promise((resolve, reject) => {
      launchImageLibrary(imagePickerOptions, response => {
        if (response.didCancel) {
          reject(new Error('User cancelled image picker'));
        } else if (response.errorMessage) {
          reject(new Error(response.errorMessage));
        } else if (response.assets && response.assets.length > 0) {
          resolve(response.assets[0]);
        } else {
          reject(new Error('No image selected'));
        }
      });
    });
  } catch (error) {
    throw error;
  }
};

export const pickImageFromCamera = async () => {
  try {
    const hasPermission = await PermissionService.requestCameraPermission();
    if (!hasPermission) {
      throw new Error('Camera permission denied');
    }

    return new Promise((resolve, reject) => {
      launchCamera(imagePickerOptions, response => {
        if (response.didCancel) {
          reject(new Error('User cancelled camera'));
        } else if (response.errorMessage) {
          reject(new Error(response.errorMessage));
        } else if (response.assets && response.assets.length > 0) {
          resolve(response.assets[0]);
        } else {
          reject(new Error('No image captured'));
        }
      });
    });
  } catch (error) {
    throw error;
  }
};
