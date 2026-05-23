import { create } from 'zustand';

// Lightweight client-side store. Authoritative state lives in Firebase RTDB;
// this just mirrors the slice the UI currently cares about plus local UI flags.
export const useGameStore = create((set) => ({
  user: null,
  nickname: localStorage.getItem('oau:nickname') || '',
  roomCode: null,
  room: null,
  toast: null,

  setUser: (user) => set({ user }),
  setNickname: (nickname) => {
    localStorage.setItem('oau:nickname', nickname);
    set({ nickname });
  },
  setRoomCode: (roomCode) => set({ roomCode }),
  setRoom: (room) => set({ room }),
  reset: () => set({ roomCode: null, room: null }),
}));
