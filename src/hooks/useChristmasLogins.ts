// R > src/hooks/useChristmasLogins.ts

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createEmptyLoginState,
  getBrowserStorage,
  getUtcDayKey,
  loadChristmasMode,
  loadLoginState,
  saveChristmasMode,
  saveLoginState,
} from '../services/christmasLogin.service';
import type { LoginState } from '../services/christmasLogin.service';

// cada cuánto revisamos si pasaron las 00:00 UTC con la pestaña abierta
const DAY_CHECK_INTERVAL_MS = 60_000;

interface UseChristmasLoginsResult {
  isEnabled: boolean;
  loggedAccounts: Set<string>;
  pendingAccounts: Set<string>;
  enableMode: () => void;
  disableMode: () => void;
  markLogged: (accountNames: string[]) => void;
  markPending: (accountNames: string[]) => void;
  toggleAccount: (accountName: string) => void;
  clearAll: () => void;
}

export function useChristmasLogins(): UseChristmasLoginsResult {
  const [isEnabled, setIsEnabled] = useState<boolean>(() => loadChristmasMode(getBrowserStorage()));
  const [loginState, setLoginState] = useState<LoginState>(() => loadLoginState(getBrowserStorage()));
  const dayRef = useRef<string>(getUtcDayKey());

  // si cambió el día UTC, lo marcado del día anterior ya no vale
  const ensureCurrentDay = useCallback(() => {
    const today = getUtcDayKey();
    if (today === dayRef.current) return;

    dayRef.current = today;
    setLoginState(createEmptyLoginState());
  }, []);

  useEffect(() => {
    saveChristmasMode(getBrowserStorage(), isEnabled);
  }, [isEnabled]);

  useEffect(() => {
    saveLoginState(getBrowserStorage(), loginState);
  }, [loginState]);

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

  // tilda: solo suma (marcar una cuenta ya tildada no cambia nada) y, al
  // tildarse, deja de estar pendiente
  const markLogged = useCallback(
    (accountNames: string[]) => {
      ensureCurrentDay();

      setLoginState((previous) => {
        const logged = new Set(previous.logged);
        const pending = new Set(previous.pending);
        let changed = false;

        accountNames.forEach((accountName) => {
          if (!logged.has(accountName)) {
            logged.add(accountName);
            changed = true;
          }
          if (pending.delete(accountName)) changed = true;
        });

        return changed ? { logged, pending } : previous;
      });
    },
    [ensureCurrentDay],
  );

  // pendiente (cursiva): para las cuentas de una misión grupal cerrada. Si la
  // cuenta ya estaba tildada no hace falta marcarla de nuevo
  const markPending = useCallback(
    (accountNames: string[]) => {
      ensureCurrentDay();

      setLoginState((previous) => {
        const pending = new Set(previous.pending);
        let changed = false;

        accountNames.forEach((accountName) => {
          if (!previous.logged.has(accountName) && !pending.has(accountName)) {
            pending.add(accountName);
            changed = true;
          }
        });

        return changed ? { logged: previous.logged, pending } : previous;
      });
    },
    [ensureCurrentDay],
  );

  const toggleAccount = useCallback(
    (accountName: string) => {
      ensureCurrentDay();

      setLoginState((previous) => {
        const logged = new Set(previous.logged);
        const pending = new Set(previous.pending);

        if (logged.has(accountName)) {
          // destildar no devuelve la cursiva: vuelve a "no entré", sin marca
          logged.delete(accountName);
        } else {
          logged.add(accountName);
          pending.delete(accountName);
        }

        return { logged, pending };
      });
    },
    [ensureCurrentDay],
  );

  const clearAll = useCallback(() => setLoginState(createEmptyLoginState()), []);

  return {
    isEnabled,
    loggedAccounts: loginState.logged,
    pendingAccounts: loginState.pending,
    enableMode,
    disableMode,
    markLogged,
    markPending,
    toggleAccount,
    clearAll,
  };
}
