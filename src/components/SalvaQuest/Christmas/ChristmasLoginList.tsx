// R > src/components/SalvaQuest/Christmas/ChristmasLoginList.tsx

import { useEffect, useState } from 'react';
import { Box, Button, Checkbox, Divider, FormControlLabel, Stack, Typography } from '@mui/material';

interface ChristmasLoginListProps {
  accountNames: string[];
  loggedAccounts: Set<string>;
  onToggleAccount: (accountName: string) => void;
  onClearAll: () => void;
}

// ventana para confirmar "Destildar todo": si no se toca de nuevo, se cancela
const CONFIRM_WINDOW_MS = 3000;

export function ChristmasLoginList({
  accountNames,
  loggedAccounts,
  onToggleAccount,
  onClearAll,
}: ChristmasLoginListProps) {
  const [isConfirmingClear, setIsConfirmingClear] = useState(false);
  const loggedCount = accountNames.filter((accountName) => loggedAccounts.has(accountName)).length;

  useEffect(() => {
    if (!isConfirmingClear) return undefined;

    const timerId = window.setTimeout(() => setIsConfirmingClear(false), CONFIRM_WINDOW_MS);
    return () => window.clearTimeout(timerId);
  }, [isConfirmingClear]);

  // destildar todo no se puede deshacer (no hay forma de recordar quién estaba
  // tildado), por eso pide un segundo toque
  const handleClearClick = () => {
    if (!isConfirmingClear) {
      setIsConfirmingClear(true);
      return;
    }

    setIsConfirmingClear(false);
    onClearAll();
  };

  return (
    <Box role="group" aria-label="Cuentas con las que ya entré hoy">
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1}
        sx={{ px: 1.5, py: 1 }}
      >
        <Box>
          <Typography variant="subtitle2">Regalo diario</Typography>
          <Typography variant="caption" color="text.secondary">
            {loggedCount} de {accountNames.length} cuentas
          </Typography>
        </Box>

        <Button
          size="small"
          variant={isConfirmingClear ? 'outlined' : 'text'}
          color={isConfirmingClear ? 'error' : 'inherit'}
          onClick={handleClearClick}
          disabled={loggedCount === 0 && !isConfirmingClear}
          sx={{ whiteSpace: 'nowrap' }}
        >
          {isConfirmingClear ? '¿Seguro?' : 'Destildar todo'}
        </Button>
      </Stack>

      <Divider />

      <Box sx={{ maxHeight: 'min(50vh, 380px)', overflowY: 'auto', py: 0.5 }}>
        {accountNames.map((accountName) => {
          const isLogged = loggedAccounts.has(accountName);

          return (
            <FormControlLabel
              key={accountName}
              sx={{ display: 'flex', m: 0, px: 1, '&:hover': { bgcolor: 'action.hover' } }}
              control={
                <Checkbox
                  size="small"
                  color="success"
                  checked={isLogged}
                  onChange={() => onToggleAccount(accountName)}
                />
              }
              label={
                <Typography
                  variant="body2"
                  component={isLogged ? 's' : 'span'}
                  sx={{
                    color: isLogged ? 'text.disabled' : 'text.primary',
                    textDecoration: isLogged ? 'line-through' : 'none',
                  }}
                >
                  {accountName}
                </Typography>
              }
            />
          );
        })}
      </Box>
    </Box>
  );
}
