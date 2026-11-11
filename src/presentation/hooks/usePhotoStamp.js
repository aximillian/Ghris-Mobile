import {useCallback, useEffect, useRef} from "react";
import {diContainer} from "../../di/container";
import {ServerClock} from "../../shared/utils/ServerClock";
import {stampPhoto} from "../../shared/utils/PhotoStamp";

// Dipakai form yang mengambil foto dari kamera (Attendance, Leave,
// Reimbursement). Saat form dibuka: sinkron jam server & muat nama Worker.
// Kembalikan fungsi `stamp(asset)` -> asset baru yang sudah berstempel.
// Foto dari galeri sengaja tidak distempel.
export const usePhotoStamp = () => {
  const workerNameRef = useRef("");

  useEffect(() => {
    ServerClock.sync();
    diContainer
      .get("AuthRepository")
      .getCurrentUser()
      .then(user => {
        workerNameRef.current = user?.name || "";
      })
      .catch(() => {});
  }, []);

  return useCallback(asset => stampPhoto(asset, workerNameRef.current), []);
};
