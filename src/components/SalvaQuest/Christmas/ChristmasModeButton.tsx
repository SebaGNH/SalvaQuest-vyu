// R > src/components/SalvaQuest/Christmas/ChristmasModeButton.tsx

import ParkIcon from '@mui/icons-material/Park';
import { Button, Tooltip } from '@mui/material';

interface ChristmasModeButtonProps {
  isEnabled: boolean;
  onClick: () => void;
}

const TOOLTIP_WHEN_OFF =
  'Modo navideño: llevá el registro de las cuentas con las que ya entraste hoy para reclamar el regalo diario. Al activarlo volvés a la pantalla principal y aparece el botón Regalos.';
const TOOLTIP_WHEN_ON = 'Modo navideño activado. Tocá de nuevo para desactivarlo.';

export function ChristmasModeButton({ isEnabled, onClick }: ChristmasModeButtonProps) {
  return (
    <Tooltip title={isEnabled ? TOOLTIP_WHEN_ON : TOOLTIP_WHEN_OFF} placement="bottom" arrow>
      <Button
        variant={isEnabled ? 'contained' : 'outlined'}
        color={isEnabled ? 'success' : 'inherit'}
        onClick={onClick}
        aria-label="Modo navideño"
        aria-pressed={isEnabled}
        // cuadrado, del mismo alto que los botones medianos (36.5px). En mobile
        // queda en la fila del buscador, a su derecha
        sx={{
          width: 36.5,
          height: 36.5,
          minWidth: 0,
          p: 0,
          flexShrink: 0,
          order: { xs: 4, sm: 0 },
        }}
      >
        <ParkIcon fontSize="small" />
      </Button>
    </Tooltip>
  );
}
