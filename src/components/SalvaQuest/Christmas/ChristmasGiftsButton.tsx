// R > src/components/SalvaQuest/Christmas/ChristmasGiftsButton.tsx

import { useEffect, useRef, useState } from 'react';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import { Box, Button, ClickAwayListener, Paper, Popper } from '@mui/material';
import { ChristmasLoginList } from './ChristmasLoginList';

interface ChristmasGiftsButtonProps {
  accountNames: string[];
  loggedAccounts: Set<string>;
  pendingAccounts: Set<string>;
  isPaused: boolean;
  onTogglePause: () => void;
  onToggleAccount: (accountName: string) => void;
  onClearAll: () => void;
}

// margen para pasar del botón al listado sin que se cierre en el camino
const CLOSE_DELAY_MS = 150;

export function ChristmasGiftsButton({
  accountNames,
  loggedAccounts,
  pendingAccounts,
  isPaused,
  onTogglePause,
  onToggleAccount,
  onClearAll,
}: ChristmasGiftsButtonProps) {
  const anchorRef = useRef<HTMLButtonElement | null>(null);
  const closeTimerRef = useRef<number | undefined>(undefined);

  // se abre con hover (escritorio) o con click/toque, que lo deja fijo hasta
  // que se hace click afuera o se toca Escape (en celu no existe el hover)
  const [isHovering, setIsHovering] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const isOpen = isHovering || isPinned;

  const loggedCount = accountNames.filter((accountName) => loggedAccounts.has(accountName)).length;
  const allLogged = accountNames.length > 0 && loggedCount === accountNames.length;

  const cancelPendingClose = () => window.clearTimeout(closeTimerRef.current);

  const handlePointerEnter = () => {
    cancelPendingClose();
    setIsHovering(true);
  };

  const handlePointerLeave = () => {
    cancelPendingClose();
    closeTimerRef.current = window.setTimeout(() => setIsHovering(false), CLOSE_DELAY_MS);
  };

  const closeAll = () => {
    cancelPendingClose();
    setIsHovering(false);
    setIsPinned(false);
  };

  useEffect(() => () => window.clearTimeout(closeTimerRef.current), []);

  return (
    <ClickAwayListener onClickAway={closeAll}>
      <Box
        onKeyDown={(event) => {
          if (event.key === 'Escape') closeAll();
        }}
        // en mobile ocupa su propia fila para no apretar a Listar y Limpiar
        sx={{ order: { xs: 3, sm: 0 }, width: { xs: '100%', sm: 'auto' }, flexShrink: 0 }}
      >
        <Button
          ref={anchorRef}
          fullWidth
          variant="outlined"
          // rojo = pausado (gana sobre el verde de "todas hechas"): borde, texto e ícono
          color={isPaused ? 'error' : allLogged ? 'success' : 'inherit'}
          startIcon={<CardGiftcardIcon />}
          aria-haspopup="true"
          aria-expanded={isOpen}
          onClick={() => setIsPinned((previous) => !previous)}
          onMouseEnter={handlePointerEnter}
          onMouseLeave={handlePointerLeave}
          // ancho mínimo como el resto, pero crece si el contador lo necesita
          sx={{
            minWidth: 160,
            px: 2,
            whiteSpace: 'nowrap',
            // el borde de MUI en "error" es rojo a media opacidad: lo dejamos pleno
            ...(isPaused && { borderColor: 'error.main', '&:hover': { borderColor: 'error.main' } }),
          }}
        >
          Regalos {loggedCount}/{accountNames.length}
        </Button>

        <Popper
          open={isOpen}
          anchorEl={anchorRef.current}
          placement="bottom"
          modifiers={[{ name: 'offset', options: { offset: [0, 8] } }]}
          sx={{ zIndex: (theme) => theme.zIndex.modal }}
        >
          <Paper
            elevation={8}
            onMouseEnter={handlePointerEnter}
            onMouseLeave={handlePointerLeave}
            sx={{ width: 280, maxWidth: 'calc(100vw - 32px)' }}
          >
            <ChristmasLoginList
              accountNames={accountNames}
              loggedAccounts={loggedAccounts}
              pendingAccounts={pendingAccounts}
              isPaused={isPaused}
              onTogglePause={onTogglePause}
              onToggleAccount={onToggleAccount}
              onClearAll={onClearAll}
            />
          </Paper>
        </Popper>
      </Box>
    </ClickAwayListener>
  );
}
