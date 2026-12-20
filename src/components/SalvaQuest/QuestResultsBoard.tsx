// R > src/components/SalvaQuest/QuestResultsBoard.tsx

import { Alert, Stack } from '@mui/material';
import type {
  BoardStatus,
  BoardViewMode,
  ClassifiedBoard,
  ParsedAccount,
} from '../../types/mission.types';
import { GroupedMissionsSection } from './GroupedMissionsSection';
import { IndividualAccountsSection } from './IndividualAccountsSection';
import type { HideActionLabels } from './IndividualAccountsSection';
import { isHuskExtermination } from '../../services/missionColors.service';
import { partitionAccountsForList } from '../../services/missionSearch.service';

const HINT_TEXT =
  'Copiá el listado de cuentas con sus misiones (Ctrl+C / Cmd+C) y tocá Pegar. Lo tomamos directo del portapapeles, no hace falta pegarlo a mano.';

// la X de Listar siempre marca la cuenta como "ya entré"; si además tiene
// Husk Extermination a la vista, las saca de la lista
function getListHideLabels(account: ParsedAccount): HideActionLabels {
  const hasHusk = account.missions.some((mission) => isHuskExtermination(mission.name));

  return hasHusk
    ? {
        tooltip: 'Quitar las Husk Extermination y marcar que ya entré con esta cuenta',
        ariaLabel: `Quitar Husk Extermination de ${account.name}`,
      }
    : {
        tooltip: 'Marcar que ya entré con esta cuenta',
        ariaLabel: `Marcar que ya entré con ${account.name}`,
      };
}

interface QuestResultsBoardProps {
  status: BoardStatus;
  viewMode: BoardViewMode;
  searchQuery: string;
  board: ClassifiedBoard | null;
  errorMessage: string | null;
  hiddenMissionNames: Set<string>;
  hiddenAccountNames: Set<string>;
  hiddenHuskAccountNames: Set<string>;
  onHideMission: (missionName: string) => void;
  onHideAccount: (accountName: string) => void;
  onHideListAccount: (accountName: string) => void;
}

export function QuestResultsBoard({
  status,
  viewMode,
  searchQuery,
  board,
  errorMessage,
  hiddenMissionNames,
  hiddenAccountNames,
  hiddenHuskAccountNames,
  onHideMission,
  onHideAccount,
  onHideListAccount,
}: QuestResultsBoardProps) {
  if (status === 'empty') {
    return <Alert severity="info">{HINT_TEXT}</Alert>;
  }

  if (status === 'error' || !board) {
    return (
      <Alert severity="error">
        {errorMessage ??
          'No pude reconocer ninguna cuenta en el texto copiado. Revisá que el formato sea el de siempre.'}
      </Alert>
    );
  }

  // las misiones y cuentas que el usuario fue marcando como completadas se
  // sacan de las listas correspondientes
  const grupalesAlta = board.grupalesAlta.filter((entry) => !hiddenMissionNames.has(entry.missionName));
  const grupalesMedia = board.grupalesMedia.filter((entry) => !hiddenMissionNames.has(entry.missionName));
  const individualesAlta = board.individualesAlta.filter((account) => !hiddenAccountNames.has(account.name));
  const individualesBaja = board.individualesBaja.filter((account) => !hiddenAccountNames.has(account.name));

  const groupedMissionNames = new Set([
    ...grupalesAlta.map((entry) => entry.missionName),
    ...grupalesMedia.map((entry) => entry.missionName),
  ]);

  // vista "Listar": todas las cuentas con todas sus misiones, sin tocar lo
  // que se ocultó en la clasificación (al volver sigue todo como estaba).
  // Orden de recuadros: con la misión buscada, sin ella, y al final las
  // cuentas que no tienen ninguna misión
  if (viewMode === 'allMissions') {
    // a las cuentas a las que se les quitaron las Husk se les saca de la vista;
    // si no les queda nada, caen solas al recuadro de cuentas sin misiones
    const accountsForList = board.allAccounts.map((account) =>
      hiddenHuskAccountNames.has(account.name)
        ? { ...account, missions: account.missions.filter((mission) => !isHuskExtermination(mission.name)) }
        : account,
    );

    const { matching, notMatching, withoutMissions } = partitionAccountsForList(
      accountsForList,
      searchQuery,
    );
    const trimmedQuery = searchQuery.trim();
    const isSearching = trimmedQuery.length > 0;

    return (
      <Stack spacing={3}>
        {isSearching && matching.length === 0 && (
          <Alert severity="info">Ninguna cuenta tiene una misión que coincida con “{trimmedQuery}”.</Alert>
        )}

        <IndividualAccountsSection
          title={isSearching ? 'CUENTAS CON LA MISIÓN BUSCADA' : 'TODAS LAS MISIONES POR CUENTA'}
          accounts={matching}
          groupedMissionNames={groupedMissionNames}
          onHideAccount={onHideListAccount}
          getHideLabels={getListHideLabels}
        />

        <IndividualAccountsSection
          title="CUENTAS SIN LA MISIÓN BUSCADA"
          accounts={notMatching}
          groupedMissionNames={groupedMissionNames}
          onHideAccount={onHideListAccount}
          getHideLabels={getListHideLabels}
        />

        <IndividualAccountsSection
          title="CUENTAS SIN MISIONES DISPONIBLES"
          accounts={withoutMissions}
          groupedMissionNames={groupedMissionNames}
          onHideAccount={onHideListAccount}
          getHideLabels={getListHideLabels}
        />
      </Stack>
    );
  }

  const nothingToShow =
    grupalesAlta.length === 0 &&
    grupalesMedia.length === 0 &&
    individualesAlta.length === 0 &&
    individualesBaja.length === 0;

  if (nothingToShow) {
    return (
      <Alert severity="success">
        No quedan misiones grupales ni individuales pendientes en esta tanda.
      </Alert>
    );
  }

  return (
    <Stack spacing={3}>
      <GroupedMissionsSection
        title="🥇 GRUPALES – PRIORIDAD ALTA 🥇"
        entries={grupalesAlta}
        groupedMissionNames={groupedMissionNames}
        onHideMission={onHideMission}
      />

      <GroupedMissionsSection
        title="🌓 GRUPALES – PRIORIDAD MEDIA 🌓"
        entries={grupalesMedia}
        groupedMissionNames={groupedMissionNames}
        onHideMission={onHideMission}
      />

      <IndividualAccountsSection
        title="🔥 INDIVIDUALES – PRIORIDAD ALTA (3 MISIONES) 🔥"
        accounts={individualesAlta}
        groupedMissionNames={groupedMissionNames}
        onHideAccount={onHideAccount}
      />

      <IndividualAccountsSection
        title="🔻 INDIVIDUALES – PRIORIDAD BAJA (2 MISIONES) 🔻"
        accounts={individualesBaja}
        onHideAccount={onHideAccount}
      />
    </Stack>
  );
}
