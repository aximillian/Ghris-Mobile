// Stempel foto kamera di form Attendance, Reimbursement, dan Leave (bukan foto profil, bukan galeri; §4.2):
// menyamakan jam dengan Service dan memuat nama Talent saat form dibuka.
import {useCallback, useEffect, useRef} from "react";
import {ServerClock} from "../../shared/utils/ServerClock";
import {stampPhoto} from "../../shared/utils/PhotoStamp";
import {readCachedUser} from "../../shared/utils/userCache";

// Hasilnya fungsi stamp(asset) yang mengembalikan foto baru yang sudah berstempel.
export const usePhotoStamp = () => {
  const workerNameRef = useRef("");

  useEffect(() => {
    ServerClock.sync();
    // Nama Talent dibaca dari profil tersimpan di HP.
    async function loadName() {
      const user = await readCachedUser();
      if (user && user.name) {
        workerNameRef.current = user.name;
      }
    }
    loadName();
  }, []);

  return useCallback(asset => stampPhoto(asset, workerNameRef.current), []);
};
