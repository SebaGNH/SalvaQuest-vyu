// R > src/services/missionParser.service.ts

import type { ParsedAccount } from '../types/mission.types';

const REROLLS_REGEX = /^Rerolls:\s*(\d+)/i;

// líneas que acompañan a una misión pero no son su nombre: la recompensa
// (100, 150, 250), el progreso (0/300), el id interno (Quest:...), el botón
// "Replace", el aviso "No active daily quests found." que pone el launcher
// cuando una cuenta no tiene nada para jugar (esa cuenta queda con 0 misiones)
// y la notificación "Daily quest claimed on 21 account(s)." que a veces se
// cuela al copiar. Con esto el parser lee tanto el formato nuevo (nombre +
// número) como el viejo (nombre + Quest + xp + recurso + progreso)
const NOISE_LINE_REGEXES = [
  /^\d+$/,
  /^\d+\s*\/\s*\d+$/,
  /^Quest:/i,
  /^Replace$/i,
  /^No active daily quests/i,
  /^Daily quests? claimed on \d+ account/i,
];

// cuentas que son para otra cosa: se ignoran por completo (no suman al
// contador ni aparecen en ninguna lista). Se compara sin distinguir mayúsculas
const IGNORED_ACCOUNT_PREFIXES = ['botirini'];

function isIgnoredAccount(accountName: string): boolean {
  const normalizedName = accountName.toLowerCase();
  return IGNORED_ACCOUNT_PREFIXES.some((prefix) => normalizedName.startsWith(prefix));
}

function isNoiseLine(line: string): boolean {
  return NOISE_LINE_REGEXES.some((regex) => regex.test(line));
}

/**
 * Parsea el texto copiado del Aerial Launcher (Daily Quests) a una lista de
 * cuentas con sus misiones.
 *
 * Formato actual:
 *
 *   NombreCuenta
 *   Rerolls: N
 *   NombreMision
 *   100
 *   OtraMision
 *   100
 *
 * Una cuenta nueva arranca cuando la línea siguiente matchea "Rerolls: N".
 * Todo lo que viene antes de la primera cuenta (menú, textos de la pantalla)
 * se ignora, y después de cada cuenta toda línea que no sea ruido cuenta como
 * una misión de esa cuenta.
 */
export function parseMissionsText(rawText: string): ParsedAccount[] {
  const lines = rawText
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const accounts: ParsedAccount[] = [];
  let currentAccount: ParsedAccount | null = null;
  let i = 0;

  while (i < lines.length) {
    const nextLine = lines[i + 1];
    const rerollsMatch = nextLine ? nextLine.match(REROLLS_REGEX) : null;

    if (rerollsMatch) {
      if (isIgnoredAccount(lines[i])) {
        // sin cuenta actual, las misiones que siguen no se le asignan a nadie
        currentAccount = null;
      } else {
        currentAccount = {
          name: lines[i],
          rerolls: Number(rerollsMatch[1]),
          missions: [],
        };
        accounts.push(currentAccount);
      }
      i += 2;
      continue;
    }

    // antes de la primera cuenta no hay a quién asignarle la línea: es el menú
    if (currentAccount && !isNoiseLine(lines[i])) {
      currentAccount.missions.push({ name: lines[i] });
    }

    i += 1;
  }

  return accounts;
}
