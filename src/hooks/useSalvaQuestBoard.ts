// R > src/hooks/useSalvaQuestBoard.ts

import { useCallback, useState } from 'react';
import type { BoardStatus, BoardViewMode, ClassifiedBoard } from '../types/mission.types';
import { parseMissionsText } from '../services/missionParser.service';
import { classifyMissions } from '../services/missionClassifier.service';

interface UseSalvaQuestBoardResult {
  status: BoardStatus;
  board: ClassifiedBoard | null;
  accountsProcessed: number;
  errorMessage: string | null;
  isProcessing: boolean;
  hiddenMissionNames: Set<string>;
  hiddenAccountNames: Set<string>;
  hiddenHuskAccountNames: Set<string>;
  viewMode: BoardViewMode;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  handleConfirm: () => Promise<void>;
  handleClear: () => void;
  handleToggleViewMode: () => void;
  handleHideMission: (missionName: string) => void;
  handleHideAccount: (accountName: string) => void;
  handleHideHuskMissions: (accountName: string) => void;
}

export function useSalvaQuestBoard(): UseSalvaQuestBoardResult {
  const [status, setStatus] = useState<BoardStatus>('empty');
  const [board, setBoard] = useState<ClassifiedBoard | null>(null);
  const [accountsProcessed, setAccountsProcessed] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hiddenMissionNames, setHiddenMissionNames] = useState<Set<string>>(new Set());
  const [hiddenAccountNames, setHiddenAccountNames] = useState<Set<string>>(new Set());
  // cuentas a las que, en la vista "Listar", se les sacaron las Husk Extermination
  const [hiddenHuskAccountNames, setHiddenHuskAccountNames] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<BoardViewMode>('classification');
  const [searchQuery, setSearchQuery] = useState('');

  const handleConfirm = useCallback(async () => {
    setIsProcessing(true);
    setErrorMessage(null);

    let clipboardText = '';

    try {
      clipboardText = await navigator.clipboard.readText();
    } catch (err) {
      // esto pasa típicamente si el navegador no dio permiso de portapapeles
      console.log('[useSalvaQuestBoard] No se pudo leer el portapapeles:', err);
      setStatus('error');
      setErrorMessage(
        'No pude acceder al portapapeles. Revisá que le hayas dado permiso al navegador ' +
          'y que hayas copiado el texto antes de tocar Pegar.',
      );
      setBoard(null);
      setIsProcessing(false);
      return;
    }

    if (!clipboardText.trim()) {
      setStatus('error');
      setErrorMessage('El portapapeles está vacío. Copiá el listado de misiones y volvé a tocar Pegar.');
      setBoard(null);
      setIsProcessing(false);
      return;
    }

    try {
      const accounts = parseMissionsText(clipboardText);

      if (accounts.length === 0) {
        console.log('[useSalvaQuestBoard] No se detectaron cuentas en el texto del portapapeles');
        setStatus('error');
        setErrorMessage(
          'No reconocí ninguna cuenta en lo que tenías copiado. Revisá que el formato sea el de siempre.',
        );
        setBoard(null);
        setIsProcessing(false);
        return;
      }

      const classified = classifyMissions(accounts);
      setBoard(classified);
      setAccountsProcessed(accounts.length);
      setHiddenMissionNames(new Set());
      setHiddenAccountNames(new Set());
      setHiddenHuskAccountNames(new Set());
      setViewMode('classification');
      setSearchQuery('');
      setStatus('success');
    } catch (err) {
      console.log('[useSalvaQuestBoard] Error al procesar el texto de misiones:', err);
      setStatus('error');
      setErrorMessage('Ocurrió un error inesperado al procesar el texto copiado.');
      setBoard(null);
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const handleClear = useCallback(() => {
    setBoard(null);
    setAccountsProcessed(0);
    setErrorMessage(null);
    setHiddenMissionNames(new Set());
    setHiddenAccountNames(new Set());
    setHiddenHuskAccountNames(new Set());
    setViewMode('classification');
    setSearchQuery('');
    setStatus('empty');
  }, []);

  // alternar la vista no toca board ni lo oculto: al volver, todo queda como estaba
  const handleToggleViewMode = useCallback(() => {
    setSearchQuery('');
    setViewMode((previous) => (previous === 'classification' ? 'allMissions' : 'classification'));
  }, []);

  const handleHideMission = useCallback((missionName: string) => {
    setHiddenMissionNames((previous) => {
      const next = new Set(previous);
      next.add(missionName);
      return next;
    });
  }, []);

  const handleHideAccount = useCallback((accountName: string) => {
    setHiddenAccountNames((previous) => {
      const next = new Set(previous);
      next.add(accountName);
      return next;
    });
  }, []);

  const handleHideHuskMissions = useCallback((accountName: string) => {
    setHiddenHuskAccountNames((previous) => {
      if (previous.has(accountName)) return previous;

      const next = new Set(previous);
      next.add(accountName);
      return next;
    });
  }, []);

  return {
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
  };
}
