import RNFS from 'react-native-fs';
import {Platform} from 'react-native';

class FileSystemUtils {
  constructor() {
    this.DocumentDirectoryPath = RNFS.DocumentDirectoryPath;
    this.CachesDirectoryPath = RNFS.CachesDirectoryPath;
    this.ExternalDirectoryPath = RNFS.ExternalDirectoryPath;
    this.ExternalStorageDirectoryPath = RNFS.ExternalStorageDirectoryPath;
    this.TemporaryDirectoryPath = RNFS.TemporaryDirectoryPath;
    this.LibraryDirectoryPath = RNFS.LibraryDirectoryPath;
  }

  // Create directory
  async createDirectory(path) {
    try {
      const exists = await RNFS.exists(path);
      if (!exists) {
        await RNFS.mkdir(path);
        return true;
      }
      return true;
    } catch (error) {
      console.log('Error creating directory:', error);
      return false;
    }
  }

  // Write file
  async writeFile(path, content, encoding = 'utf8') {
    try {
      await RNFS.writeFile(path, content, encoding);
      return true;
    } catch (error) {
      console.log('Error writing file:', error);
      return false;
    }
  }

  // Read file
  async readFile(path, encoding = 'utf8') {
    try {
      const content = await RNFS.readFile(path, encoding);
      return content;
    } catch (error) {
      console.log('Error reading file:', error);
      return null;
    }
  }

  // Check if file exists
  async exists(path) {
    try {
      return await RNFS.exists(path);
    } catch (error) {
      console.log('Error checking file existence:', error);
      return false;
    }
  }

  // Delete file
  async deleteFile(path) {
    try {
      await RNFS.unlink(path);
      return true;
    } catch (error) {
      console.log('Error deleting file:', error);
      return false;
    }
  }

  // Copy file
  async copyFile(from, to) {
    try {
      await RNFS.copyFile(from, to);
      return true;
    } catch (error) {
      console.log('Error copying file:', error);
      return false;
    }
  }

  // Move file
  async moveFile(from, to) {
    try {
      await RNFS.moveFile(from, to);
      return true;
    } catch (error) {
      console.log('Error moving file:', error);
      return false;
    }
  }

  // Read directory
  async readDir(path) {
    try {
      const items = await RNFS.readDir(path);
      return items;
    } catch (error) {
      console.log('Error reading directory:', error);
      return [];
    }
  }

  // Get file stats
  async stat(path) {
    try {
      const stats = await RNFS.stat(path);
      return stats;
    } catch (error) {
      console.log('Error getting file stats:', error);
      return null;
    }
  }

  // Download file
  async downloadFile(fromUrl, toFile, progressCallback) {
    try {
      const downloadOptions = {
        fromUrl,
        toFile,
        progressDivider: 1,
        begin: (res) => {
          console.log('Download started:', res);
        },
        progress: (res) => {
          if (progressCallback) {
            const progress = (res.bytesWritten / res.contentLength) * 100;
            progressCallback(progress, res);
          }
        },
      };

      const result = await RNFS.downloadFile(downloadOptions).promise;
      return result;
    } catch (error) {
      console.log('Error downloading file:', error);
      return null;
    }
  }

  // Upload file (basic implementation)
  async uploadFile(url, filePath, method = 'POST', headers = {}) {
    try {
      const uploadOptions = {
        toUrl: url,
        files: [
          {
            name: 'file',
            filename: filePath.split('/').pop(),
            filepath: filePath,
            filetype: 'application/octet-stream',
          },
        ],
        method,
        headers,
      };

      const result = await RNFS.uploadFiles(uploadOptions).promise;
      return result;
    } catch (error) {
      console.log('Error uploading file:', error);
      return null;
    }
  }

  // Get file size
  async getFileSize(path) {
    try {
      const stats = await this.stat(path);
      return stats ? stats.size : 0;
    } catch (error) {
      console.log('Error getting file size:', error);
      return 0;
    }
  }

  // Get app documents path
  getDocumentsPath() {
    return this.DocumentDirectoryPath;
  }

  // Get app cache path
  getCachePath() {
    return this.CachesDirectoryPath;
  }

  // Get temp path
  getTempPath() {
    return this.TemporaryDirectoryPath;
  }

  // Platform specific paths
  getExternalStoragePath() {
    return Platform.OS === 'android' ? this.ExternalStorageDirectoryPath : null;
  }

  // Create unique filename
  createUniqueFileName(extension = '') {
    const timestamp = new Date().getTime();
    const random = Math.floor(Math.random() * 1000);
    return `file_${timestamp}_${random}${extension}`;
  }

  // Get file extension
  getFileExtension(filename) {
    return filename.split('.').pop();
  }

  // Get filename without extension
  getFileNameWithoutExtension(filename) {
    return filename.replace(/\.[^/.]+$/, '');
  }
}

export default new FileSystemUtils();
