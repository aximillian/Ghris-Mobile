import {useCallback, useEffect, useRef} from "react";
import {ServerClock} from "../../shared/utils/ServerClock";
import {stampPhoto} from "../../shared/utils/PhotoStamp";
import {readCachedUser} from "../../shared/utils/userCache";

// Beri stempel pada foto.
export function usePhotoStamp() {
  const workerNameRef = useRef("");

  // Ambil jam Service dan nama Talent.
  useEffect(() => {
    ServerClock.sync();
    async function loadName() {
      const user = await readCachedUser();
      if (user && user.name) {
        workerNameRef.current = user.name;
      }
    }
    loadName();
  }, []);

  return useCallback(asset => stampPhoto(asset, workerNameRef.current), []);
}
