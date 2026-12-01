import type { StateCreator } from 'zustand';

export type SessionSlice = {
  accessToken: string | null;
  signedOut: boolean;
  setToken: (token: string | null) => void;
  signOut: () => void;
  clearSignedOut: () => void;
};

export const createSessionSlice: StateCreator<SessionSlice> = (set) => {
  const setToken = (accessToken: string | null) => set({ accessToken });
  const signOut = () => set({ accessToken: null, signedOut: true });
  const clearSignedOut = () => set({ signedOut: false });
  return {
    accessToken: null,
    signedOut: false,
    setToken,
    signOut,
    clearSignedOut,
  };
};
