// R > src/components/SalvaQuest/Christmas/ChristmasLoginList.tsx

import { useEffect, useState } from 'react';
import { Box, Button, Checkbox, Divider, FormControlLabel, Stack, Typography } from '@mui/material';

interface ChristmasLoginListProps {
  accountNames: string[];
  loggedAccounts: Set<string>;
  pendingAccounts: Set<string>;
  onToggleAccount: (accountName: string) => void;
  onClearAll: () => void;
}

// ventana para confirmar "Destildar todo": si no se toca de nuevo, se cancela
const CONFIRM_WINDOW_MS = 3000;

// Primero las que todavía faltan, en el orden en que se pegaron. Después las
// ya tildadas, en el orden en que se fueron tildando (el Set recuerda el orden
// de inserción), así cada cuenta que tildás aparece al final de la lista.
function orderAccountNames(accountNames: string[], loggedAccounts: Set<string>): string[] {
  const knownNames = new Set(accountNames);
  const notLogged = accountNames.filter((accountName) => !loggedAccounts.has(accountName));
  const logged = [...loggedAccounts].filter((accountName) => knownNames.has(accountName));

  return [...notLogged, ...logged];
}

export function ChristmasLoginList({
  accountNames,
  loggedAccounts,
  pendingAccounts,
  onToggleAccount,
  onClearAll,
}: ChristmasLoginListProps) {
  const [isConfirmingClear, setIsConfirmingClear] = useState(false);
  const hasLoggedAccounts = accountNames.some((accountName) => loggedAccounts.has(accountName));
  const orderedNames = orderAccountNames(accountNames, loggedAccounts);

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
        sx={{ px: 1.5, py: 0.75 }}
      >
        <Typography variant="subtitle2">Regalo diario</Typography>

        <Button
          size="small"
          variant={isConfirmingClear ? 'outlined' : 'text'}
          color={isConfirmingClear ? 'error' : 'inherit'}
          onClick={handleClearClick}
          disabled={!hasLoggedAccounts && !isConfirmingClear}
          sx={{ whiteSpace: 'nowrap' }}
        >
          {isConfirmingClear ? '¿Seguro?' : 'Destildar todo'}
        </Button>
      </Stack>

      <Divider />

      {/* sin scroll: con filas compactas entran todas las cuentas. El tope de
          alto solo actúa si la pantalla es tan baja que no hay otra salida */}
      <Box sx={{ maxHeight: 'calc(100vh - 160px)', overflowY: 'auto', py: 0.5 }}>
        {orderedNames.map((accountName) => {
          const isLogged = loggedAccounts.has(accountName);
          const isPending = !isLogged && pendingAccounts.has(accountName);

          // tildada = tachada; pendiente (misión grupal cerrada) = cursiva
          let labelComponent: 's' | 'em' | 'span' = 'span';
          if (isLogged) labelComponent = 's';
          else if (isPending) labelComponent = 'em';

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
                  sx={{ p: '3px', mr: 0.5 }}
                />
              }
              label={
                <Typography
                  variant="body2"
                  component={labelComponent}
                  sx={{
                    color: isLogged ? 'text.disabled' : 'text.primary',
                    textDecoration: isLogged ? 'line-through' : 'none',
                    fontStyle: isPending ? 'italic' : 'normal',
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
