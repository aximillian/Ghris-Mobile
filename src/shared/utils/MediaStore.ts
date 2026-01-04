import { Platform } from 'react-native';

export async function MediaStore(filePath: string, fileName: string): Promise<string> {
  if (Platform.OS === 'android' && Platform.Version >= 30) {
    try {
      const RNFetchBlob = require('rn-fetch-blob').default;
      const { fs } = RNFetchBlob;
      const destPath = `${fs.dirs.PictureDir}/${fileName}`;
      await fs.cp(filePath, destPath);
      return destPath;
    } catch (err) {
      return filePath;
    }
  }
  return filePath;
}