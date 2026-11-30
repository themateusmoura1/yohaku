import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { EMPTY_DATA, type AppData } from './types';
import { deleteEncrypted, loadEncrypted, saveEncrypted } from './storage';
import { deleteAudioKey, deleteProtectedAudio } from './audioVault';

type StoreValue = {
  data: AppData;
  hydrated: boolean;
  update: (recipe: (current: AppData) => AppData) => void;
  replace: (data: AppData) => void;
  deleteAll: () => Promise<void>;
};

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(EMPTY_DATA);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => { let alive = true; void loadEncrypted().then((stored) => { if (alive && stored) setData(stored); }).finally(() => { if (alive) setHydrated(true); }); return () => { alive = false; }; }, []);
  const persist = useCallback((next: AppData) => { setData(next); void saveEncrypted(next); }, []);
  const update = useCallback((recipe: (current: AppData) => AppData) => setData((current) => { const next = recipe(current); void saveEncrypted(next); return next; }), []);
  const deleteAll = useCallback(async () => {
    const audioUris = [data.draft?.pendingAudioUri, ...data.pages.map((page) => page.audioUri)];
    await Promise.all(audioUris.map((uri) => deleteProtectedAudio(uri)));
    await deleteEncrypted();
    await deleteAudioKey();
    setData(EMPTY_DATA);
  }, [data]);
  const value = useMemo(() => ({ data, hydrated, update, replace: persist, deleteAll }), [data, deleteAll, hydrated, persist, update]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useStore must be used inside StoreProvider');
  return value;
}
