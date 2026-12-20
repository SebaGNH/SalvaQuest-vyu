// R > src/hooks/useChristmasLogins.ts

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getBrowserStorage,
  getUtcDayKey,
  loadChristmasMode,
  loadLoggedAccounts,
  saveChristmasMode,
  saveLoggedAccounts,
} from '../services/christmasLogin.service';

// cada cuánto revisamos si pasaron las 00:00 UTC con la pestaña abierta
const DAY_CHECK_INTERVAL_MS = 60_000;

interface UseChristmasLoginsResult {
  isEnabled: boolean;
  loggedAccounts: Set<string>;
  enableMode: () => void;
  disableMode: () => void;
  markLogged: (accountNames: string[]) => void;
  toggleAccount: (accountName: string) => void;
  clearAll: () => void;
}

export function useChristmasLogins(): UseChristmasLoginsResult {
  const [isEnabled, setIsEnabled] = useState<boolean>(() => loadChristmasMode(getBrowserStorage()));
  const [loggedAccounts, setLoggedAccounts] = useState<Set<string>>(() =>
    loadLoggedAccounts(getBrowserStorage()),
  );
  const dayRef = useRef<string>(getUtcDayKey());

  // si cambió el día UTC, los tildes anteriores ya no valen
  const ensureCurrentDay = useCallback(() => {
    const today = getUtcDayKey();
    if (today === dayRef.current) return;

    dayRef.current = today;
    setLoggedAccounts(new Set());
  }, []);

  useEffect(() => {
    saveChristmasMode(getBrowserStorage(), isEnabled);
  }, [isEnabled]);

  useEffect(() => {
    saveLoggedAccounts(getBrowserStorage(), loggedAccounts);
  }, [loggedAccounts]);

  useEffect(() => {
    const intervalId = window.setInterval(ensureCurrentDay, DAY_CHECK_INTERVAL_MS);

    // al volver a la pestaña (ej: la dejaste abierta toda la noche) revisamos al toque
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') ensureCurrentDay();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [ensureCurrentDay]);

  const enableMode = useCallback(() => setIsEnabled(true), []);
  const disableMode = useCallback(() => setIsEnabled(false), []);

  // solo suma: marcar una cuenta que ya estaba tildada no cambia nada
  const markLogged = useCallback(
    (accountNames: string[]) => {
      ensureCurrentDay();

      setLoggedAccounts((previous) => {
        const next = new Set(previous);
        accountNames.forEach((accountName) => next.add(accountName));
        return next.size === previous.size ? previous : next;
      });
    },
    [ensureCurrentDay],
  );

  const toggleAccount = useCallback(
    (accountName: string) => {
      ensureCurrentDay();

      setLoggedAccounts((previous) => {
        const next = new Set(previous);
        if (next.has(accountName)) {
          next.delete(accountName);
        } else {
          next.add(accountName);
        }
        return next;
      });
    },
    [ensureCurrentDay],
  );

  const clearAll = useCallback(() => setLoggedAccounts(new Set()), []);

  return { isEnabled, loggedAccounts, enableMode, disableMode, markLogged, toggleAccount, clearAll };
}
