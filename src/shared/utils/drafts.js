// Draf pengajuan baru yang gagal terkirim karena tidak tersambung. Satu draf per jenis per user, foto disalin ke folder aplikasi.
import AsyncStorage from "@react-native-async-storage/async-storage";
import RNFS from "react-native-fs";
import {Logger} from "../../infrastructure/logger/Logger";
import {readCachedUser} from "./userCache";

// Jenis draf: "attendance", "leave", "reimbursement".
const DRAFT_TYPES = ["attendance", "leave", "reimbursement"];

// Pesan setelah pengajuan disimpan sebagai draf.
export const DRAFT_SAVED_MESSAGE =
  "Saved as draft. Send it again when you're back online.";

// Folder foto draf. Folder cache kamera bisa dibersihkan HP, folder dokumen aplikasi tidak.
const DRAFT_FOLDER = `${RNFS.DocumentDirectoryPath}/drafts`;

// Gagal karena tidak tersambung (internet putus, batas waktu habis, atau Service tidak bisa dihubungi).
export function isOfflineError(error) {
  return Boolean(error) && error.statusCode === 0;
}

// Kunci penyimpanan draf, contoh "@draft_leave_<userId>".
async function draftKey(type) {
  const user = await readCachedUser();
  if (!user || !user.id) {
    return null;
  }
  return `@draft_${type}_${user.id}`;
}

// Alamat berkas tanpa awalan "file://", karena react-native-fs memakai alamat biasa.
function toPath(uri) {
  if (uri.startsWith("file://")) {
    return uri.substring(7);
  }
  return uri;
}

// Salin satu foto ke folder draf. Hasilnya foto dengan uri baru, jenis dan nama tetap.
async function copyPhoto(photo, fileName) {
  const target = `${DRAFT_FOLDER}/${fileName}`;
  await RNFS.copyFile(toPath(photo.uri), target);
  let type = photo.type;
  if (!type) {
    type = "image/jpeg";
  }
  let name = photo.fileName;
  if (!name) {
    name = photo.name;
  }
  if (!name) {
    name = fileName;
  }
  return {uri: `file://${target}`, type: type, fileName: name, name: name};
}

// Hapus berkas foto draf. Berkas yang sudah tidak ada dilewati saja.
async function removePhotos(photos) {
  for (const photo of photos) {
    if (!photo) {
      continue;
    }
    try {
      const path = toPath(photo.uri);
      if (await RNFS.exists(path)) {
        await RNFS.unlink(path);
      }
    } catch (error) {
      Logger.warn("Failed to remove draft photo:", error);
    }
  }
}

// Baca draf satu jenis. Hasilnya {data, photos, savedAt} atau null kalau tidak ada.
export async function readDraft(type) {
  try {
    const key = await draftKey(type);
    if (!key) {
      return null;
    }
    const text = await AsyncStorage.getItem(key);
    if (!text) {
      return null;
    }
    return JSON.parse(text);
  } catch (error) {
    Logger.error("Failed to read draft:", error);
    return null;
  }
}

// Simpan draf baru. data berisi isian form, photos berisi foto (boleh null untuk item tanpa foto).
// Hasilnya true kalau tersimpan. Draf lama tidak ditimpa, karena hanya boleh ada satu per jenis.
export async function saveDraft(type, data, photos) {
  try {
    const key = await draftKey(type);
    if (!key) {
      return false;
    }
    const existing = await AsyncStorage.getItem(key);
    if (existing) {
      return false;
    }
    await RNFS.mkdir(DRAFT_FOLDER);
    const savedPhotos = [];
    for (let index = 0; index < photos.length; index++) {
      const photo = photos[index];
      if (photo) {
        const fileName = `${type}-${Date.now()}-${index}.jpg`;
        savedPhotos.push(await copyPhoto(photo, fileName));
      } else {
        savedPhotos.push(null);
      }
    }
    const draft = {
      data: data,
      photos: savedPhotos,
      savedAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem(key, JSON.stringify(draft));
    return true;
  } catch (error) {
    Logger.error("Failed to save draft:", error);
    return false;
  }
}

// Hapus draf satu jenis beserta fotonya.
export async function deleteDraft(type) {
  try {
    const key = await draftKey(type);
    if (!key) {
      return;
    }
    const text = await AsyncStorage.getItem(key);
    if (text) {
      const draft = JSON.parse(text);
      await removePhotos(draft.photos);
    }
    await AsyncStorage.removeItem(key);
  } catch (error) {
    Logger.error("Failed to delete draft:", error);
  }
}

// Hapus semua draf user yang sedang login. Dipanggil saat logout.
export async function deleteAllDrafts() {
  for (const type of DRAFT_TYPES) {
    await deleteDraft(type);
  }
}
