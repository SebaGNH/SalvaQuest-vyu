// R > src/services/christmasLogin.service.ts

// Módulo del evento navideño: guarda en el navegador qué cuentas ya entraron
// hoy a reclamar el regalo diario. El regalo se reinicia junto con las misiones
// diarias (00:00 UTC = 21:00 en Argentina), así que los tildes vencen a esa hora.

export type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

const LOGINS_KEY = 'salvaQuest.christmas.logins';
const MODE_KEY = 'salvaQuest.christmas.mode';

interface StoredLogins {
  day: string;
  accounts: string[];
}

// "2026-12-20" en UTC: cuando cambia este valor, venció el día del regalo
export function getUtcDayKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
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

function isStoredLogins(value: unknown): value is StoredLogins {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<StoredLogins>;

  return (
    typeof candidate.day === 'string' &&
    Array.isArray(candidate.accounts) &&
    candidate.accounts.every((name) => typeof name === 'string')
  );
}

export function loadLoggedAccounts(storage: StorageLike | null, now: Date = new Date()): Set<string> {
  if (!storage) return new Set();

  try {
    const raw = storage.getItem(LOGINS_KEY);
    if (!raw) return new Set();

    const parsed: unknown = JSON.parse(raw);
    if (!isStoredLogins(parsed)) return new Set();

    // tildes de un día anterior: ya no valen, el regalo se reinició
    return parsed.day === getUtcDayKey(now) ? new Set(parsed.accounts) : new Set();
  } catch (err) {
    console.log('[christmasLogin] No se pudieron leer las cuentas logueadas:', err);
    return new Set();
  }
}

export function saveLoggedAccounts(
  storage: StorageLike | null,
  accounts: Set<string>,
  now: Date = new Date(),
): void {
  if (!storage) return;

  try {
    const payload: StoredLogins = { day: getUtcDayKey(now), accounts: [...accounts] };
    storage.setItem(LOGINS_KEY, JSON.stringify(payload));
  } catch (err) {
    console.log('[christmasLogin] No se pudieron guardar las cuentas logueadas:', err);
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
