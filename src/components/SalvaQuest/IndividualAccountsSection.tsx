// R > src/components/SalvaQuest/IndividualAccountsSection.tsx

import CloseIcon from '@mui/icons-material/Close';
import { Box, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import type { ParsedAccount } from '../../types/mission.types';
import {
  accountHasComboMissions,
  resolveMissionColor,
  sortByMissionDisplayOrder,
} from '../../services/missionColors.service';

export interface HideActionLabels {
  tooltip: string;
  ariaLabel: string;
}

const defaultHideLabels = (account: ParsedAccount): HideActionLabels => ({
  tooltip: 'Ya la completé, sacarla de la lista',
  ariaLabel: `Ocultar cuenta ${account.name}`,
});

interface IndividualAccountsSectionProps {
  title: string;
  accounts: ParsedAccount[];
  groupedMissionNames?: Set<string>;
  // si no se pasa, no se muestra el botón de ocultar (ej: vista "Listar")
  onHideAccount?: (accountName: string) => void;
  // textos de la X; por defecto son los de ocultar la cuenta de la clasificación
  getHideLabels?: (account: ParsedAccount) => HideActionLabels;
}

export function IndividualAccountsSection({
  title,
  accounts,
  groupedMissionNames = new Set(),
  onHideAccount,
  getHideLabels = defaultHideLabels,
}: IndividualAccountsSectionProps) {
  if (accounts.length === 0) return null;

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, border: 1, borderColor: 'divider', borderRadius: 1 }}>
      <Stack direction="row" alignItems="baseline" spacing={1} flexWrap="wrap" sx={{ mb: 1 }}>
        <Typography variant="h6">{title}</Typography>
        <Typography variant="body2" color="text.secondary">
          ({accounts.length} {accounts.length === 1 ? 'cuenta' : 'cuentas'})
        </Typography>
      </Stack>

      <Stack spacing={2.5}>
        {accounts.map((account) => {
          const hasComboMissions = accountHasComboMissions(account.missions);
          const sortedMissions = sortByMissionDisplayOrder(
            account.missions,
            (mission) => mission.name,
            groupedMissionNames,
          );

          return (
            <Box key={account.name}>
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <Typography variant="subtitle1" fontWeight={600}>
                  {account.name}
                </Typography>
                {onHideAccount && (
                  <Tooltip title={getHideLabels(account).tooltip} placement="right" arrow>
                    <IconButton
                      size="small"
                      onClick={() => onHideAccount(account.name)}
                      aria-label={getHideLabels(account).ariaLabel}
                    >
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
              </Stack>

              {sortedMissions.length > 0 && (
                <Stack spacing={0.25} sx={{ mt: 0.5 }}>
                  {sortedMissions.map((mission) => (
                    <Typography
                      key={`${account.name}-${mission.name}`}
                      variant="body2"
                      sx={{
                        color: resolveMissionColor(
                          mission.name,
                          hasComboMissions,
                          groupedMissionNames.has(mission.name),
                        ),
                      }}
                    >
                      {mission.name}
                    </Typography>
                  ))}
                </Stack>
              )}
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
}
