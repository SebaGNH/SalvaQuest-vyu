// R > src/services/christmasLogin.service.ts

// Módulo del evento navideño: guarda en el navegador qué cuentas ya entraron
// hoy a reclamar el regalo diario. El regalo se reinicia todos los días a las
// 08:00 de Argentina, así que los tildes (y las cursivas) vencen a esa hora.

export type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

const LOGINS_KEY = 'salvaQuest.christmas.logins';
const MODE_KEY = 'salvaQuest.christmas.mode';
const PAUSED_KEY = 'salvaQuest.christmas.paused';

// 08:00 en Argentina = 11:00 UTC (Argentina es UTC-3 todo el año, sin horario
// de verano, así que el corte nunca se mueve)
const GIFT_RESET_HOUR_UTC = 11;
const HOUR_MS = 60 * 60 * 1000;

// "logged" = cuentas tildadas (ya entraron). "pending" = cuentas marcadas en
// cursiva al cerrar una misión grupal: falta que las tildes a mano. Un Set
// conserva el orden en que se fueron agregando, y de ahí sale el orden de la
// lista de regalos (las tildadas van al final, en el orden en que se tildaron)
export interface LoginState {
  logged: Set<string>;
  pending: Set<string>;
}

// "pending" es opcional para poder leer lo que se guardó antes de que existiera
interface StoredLogins {
  day: string;
  accounts: string[];
  pending?: string[];
}

// Identifica el "día del regalo": "2026-12-20" vale desde las 08:00 de
// Argentina de ese día hasta las 07:59 del siguiente. Cuando cambia este valor,
// venció el día y lo marcado ya no sirve. Restar 11 horas hace que el cambio de
// fecha caiga justo a las 11:00 UTC.
export function getGiftDayKey(date: Date = new Date()): string {
  return new Date(date.getTime() - GIFT_RESET_HOUR_UTC * HOUR_MS).toISOString().slice(0, 10);
}

// localStorage puede no estar disponible (modo privado, permisos): en ese caso
// la app sigue andando, solo que sin recordar nada entre recargas
export function getBrowserStorage(): StorageLike | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch (err) {
    console.log('[christmasLogin] No se pudo acceder a localStorage:', err);
    return null;
  }
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isStoredLogins(value: unknown): value is StoredLogins {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<StoredLogins>;

  return (
    typeof candidate.day === 'string' &&
    isStringArray(candidate.accounts) &&
    (candidate.pending === undefined || isStringArray(candidate.pending))
  );
}

export function createEmptyLoginState(): LoginState {
  return { logged: new Set(), pending: new Set() };
}

export function loadLoginState(storage: StorageLike | null, now: Date = new Date()): LoginState {
  if (!storage) return createEmptyLoginState();

  try {
    const raw = storage.getItem(LOGINS_KEY);
    if (!raw) return createEmptyLoginState();

    const parsed: unknown = JSON.parse(raw);
    if (!isStoredLogins(parsed)) return createEmptyLoginState();

    // datos de un día anterior: ya no valen, el regalo se reinició
    if (parsed.day !== getGiftDayKey(now)) return createEmptyLoginState();

    const logged = new Set(parsed.accounts);
    // una cuenta tildada nunca figura además como pendiente
    const pending = new Set((parsed.pending ?? []).filter((name) => !logged.has(name)));

    return { logged, pending };
  } catch (err) {
    console.log('[christmasLogin] No se pudo leer el estado de las cuentas:', err);
    return createEmptyLoginState();
  }
}

export function saveLoginState(
  storage: StorageLike | null,
  state: LoginState,
  now: Date = new Date(),
): void {
  if (!storage) return;

  try {
    const payload: StoredLogins = {
      day: getGiftDayKey(now),
      accounts: [...state.logged],
      pending: [...state.pending],
    };
    storage.setItem(LOGINS_KEY, JSON.stringify(payload));
  } catch (err) {
    console.log('[christmasLogin] No se pudo guardar el estado de las cuentas:', err);
  }
}

export function loadChristmasMode(storage: StorageLike | null): boolean {
  if (!storage) return false;

  try {
    return storage.getItem(MODE_KEY) === 'on';
  } catch (err) {
    console.log('[christmasLogin] No se pudo leer el modo navideño:', err);
    return false;
  }
}

export function saveChristmasMode(storage: StorageLike | null, enabled: boolean): void {
  if (!storage) return;

  try {
    storage.setItem(MODE_KEY, enabled ? 'on' : 'off');
  } catch (err) {
    console.log('[christmasLogin] No se pudo guardar el modo navideño:', err);
  }
}

// La pausa solo tiene sentido con el modo navideño activo (es lo único que la
// hace visible), así que si el modo está apagado nunca se carga como pausada
export function loadPausedState(storage: StorageLike | null, isModeEnabled: boolean): boolean {
  if (!storage || !isModeEnabled) return false;

  try {
    return storage.getItem(PAUSED_KEY) === 'on';
  } catch (err) {
    console.log('[christmasLogin] No se pudo leer el estado de pausa:', err);
    return false;
  }
}

export function savePausedState(storage: StorageLike | null, isPaused: boolean): void {
  if (!storage) return;

  try {
    storage.setItem(PAUSED_KEY, isPaused ? 'on' : 'off');
  } catch (err) {
    console.log('[christmasLogin] No se pudo guardar el estado de pausa:', err);
  }
}
