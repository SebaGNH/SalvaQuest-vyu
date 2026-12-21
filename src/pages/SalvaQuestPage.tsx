// R > src/pages/SalvaQuestPage.tsx

import { useCallback, useMemo } from 'react';
import { Container, Stack } from '@mui/material';
import { QuestActionsPanel } from '../components/SalvaQuest/QuestActionsPanel';
import { QuestResultsBoard } from '../components/SalvaQuest/QuestResultsBoard';
import { useChristmasLogins } from '../hooks/useChristmasLogins';
import { useSalvaQuestBoard } from '../hooks/useSalvaQuestBoard';

export function SalvaQuestPage() {
  const {
    status,
    board,
    accountsProcessed,
    errorMessage,
    isProcessing,
    hiddenMissionNames,
    hiddenAccountNames,
    hiddenHuskAccountNames,
    viewMode,
    searchQuery,
    setSearchQuery,
    handleConfirm,
    handleClear,
    handleToggleViewMode,
    handleHideMission,
    handleHideAccount,
    handleHideHuskMissions,
  } = useSalvaQuestBoard();

  const {
    isEnabled,
    isPaused,
    loggedAccounts,
    pendingAccounts,
    enableMode,
    disableMode,
    togglePause,
    markLogged,
    markPending,
    toggleAccount,
    clearAll,
  } = useChristmasLogins();

  const accountNames = useMemo(
    () => board?.allAccounts.map((account) => account.name) ?? [],
    [board],
  );

  // Cerrar con la X también marca la cuenta como "ya entré" para el regalo
  // navideño. Pasa siempre, esté o no visible el botón de regalos, así lo que
  // se cierra antes de activar el modo igual queda registrado.
  const handleHideAccountAndLog = useCallback(
    (accountName: string) => {
      handleHideAccount(accountName);
      markLogged([accountName]);
    },
    [handleHideAccount, markLogged],
  );

  // una misión grupal puede tener varias cuentas y no sabemos con cuáles de
  // ellas se hizo: las de esa misión quedan en cursiva en la lista de regalos y
  // la confirmación (el tilde) la hacés vos a mano
  const handleHideMissionAndMarkPending = useCallback(
    (missionName: string) => {
      const entry = [...(board?.grupalesAlta ?? []), ...(board?.grupalesMedia ?? [])].find(
        (groupedEntry) => groupedEntry.missionName === missionName,
      );

      handleHideMission(missionName);

      if (entry) {
        markPending(entry.accounts.map((accountRef) => accountRef.accountName));
      }
    },
    [board, handleHideMission, markPending],
  );

  // en Listar la X saca las Husk de esa cuenta y también la marca como logueada
  const handleHideListAccountAndLog = useCallback(
    (accountName: string) => {
      handleHideHuskMissions(accountName);
      markLogged([accountName]);
    },
    [handleHideHuskMissions, markLogged],
  );

  // el pino: si el modo estaba apagado lo prende y vuelve a la pantalla
  // principal (donde aparece Regalos); si estaba prendido, lo apaga
  const handleChristmasModeButtonClick = useCallback(() => {
    if (isEnabled) {
      disableMode();
      return;
    }

    enableMode();
    if (viewMode === 'allMissions') handleToggleViewMode();
  }, [isEnabled, disableMode, enableMode, viewMode, handleToggleViewMode]);

  return (
    <Container maxWidth="md" sx={{ py: { xs: 2, sm: 3 } }}>
      <Stack spacing={2.5}>
        <QuestActionsPanel
          hasResults={status === 'success'}
          accountsProcessed={accountsProcessed}
          isProcessing={isProcessing}
          viewMode={viewMode}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onConfirm={handleConfirm}
          onClear={handleClear}
          onToggleViewMode={handleToggleViewMode}
          christmas={{
            isEnabled,
            accountNames,
            loggedAccounts,
            pendingAccounts,
            isPaused,
            onTogglePause: togglePause,
            onModeButtonClick: handleChristmasModeButtonClick,
            onToggleAccount: toggleAccount,
            onClearAll: clearAll,
          }}
        />

        <QuestResultsBoard
          status={status}
          viewMode={viewMode}
          searchQuery={searchQuery}
          board={board}
          errorMessage={errorMessage}
          hiddenMissionNames={hiddenMissionNames}
          hiddenAccountNames={hiddenAccountNames}
          hiddenHuskAccountNames={hiddenHuskAccountNames}
          onHideMission={handleHideMissionAndMarkPending}
          onHideAccount={handleHideAccountAndLog}
          onHideListAccount={handleHideListAccountAndLog}
        />
      </Stack>
    </Container>
  );
}
