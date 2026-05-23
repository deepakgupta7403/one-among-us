import { useEffect, useRef, useState } from 'react';
import { onValue, ref } from 'firebase/database';
import { db } from '../firebase/config';
import { migrateHostIfMissing } from '../utils/gameLogic';

// Subscribe to a room's full snapshot in RTDB.
// Also runs host-migration when the host disappears from the player list.
export default function useRoom(code) {
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const migrationLock = useRef(false);

  useEffect(() => {
    if (!db || !code) {
      setLoading(false);
      return undefined;
    }
    const r = ref(db, `rooms/${code}`);
    const unsub = onValue(
      r,
      (snap) => {
        const val = snap.val();
        setRoom(val);
        setLoading(false);
        if (val && (!val.hostId || !val.players?.[val.hostId]) && !migrationLock.current) {
          migrationLock.current = true;
          migrateHostIfMissing(code).finally(() => {
            migrationLock.current = false;
          });
        }
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );
    return () => unsub();
  }, [code]);

  return { room, loading, error };
}
