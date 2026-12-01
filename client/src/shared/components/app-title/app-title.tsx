import { Typography } from '@mui/material';

import appIconUrl from '@/assets/icons/app-icon.svg';
import { APP_NAME } from '@/shared/constants';

import { AppIcon, AppTitleRoot } from './app-title.styles';

export const AppTitle = () => (
  <AppTitleRoot>
    {/* Decorative: the name next to it already says what this is. */}
    <AppIcon src={appIconUrl} alt="" />
    <Typography variant="h6" noWrap>
      {APP_NAME}
    </Typography>
  </AppTitleRoot>
);
