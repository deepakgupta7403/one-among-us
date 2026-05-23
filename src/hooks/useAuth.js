import { useEffect } from 'react';
import { firebaseConfigured } from '../firebase/config';
import { useGameStore } from '../store/gameStore';

// Generate (or recall) a stable local player ID. No Firebase Auth — anyone with
// the room code can join. The UID is just a per-browser identifier so the same
// person keeps their slot across refreshes.
function getOrCreateLocalUid() {
  let uid = localStorage.getItem('oau:uid');
  if (!uid) {
    uid =
      (typeof crypto !== 'undefined' && crypto.randomUUID && crypto.randomUUID()) ||
      `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem('oau:uid', uid);
  }
  return uid;
}

// Shape preserved (`{ user, loading, error }`) so call sites don't need to change.
export default function useAuth() {
  const setUser = useGameStore((s) => s.setUser);
  const user = useGameStore((s) => s.user);

  useEffect(() => {
    if (user) return;
    setUser({ uid: getOrCreateLocalUid() });
  }, [user, setUser]);

  const error = firebaseConfigured
    ? null
    : 'Firebase not configured. Copy .env.example to .env and fill it in.';

  return { user, loading: !user && !error, error };
}
