import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';

import { SESSIONS_PATH } from '@/sessions/consts';

import { useSessionsReturnSearch } from '../../hooks/use-sessions-return-search';
import { BackButton } from './back-to-sessions-button.styles';
import { BACK_TO_SESSIONS_LABEL } from './consts';

/** Leads to the sessions table, on the page and filters it was left at. */
export const BackToSessionsButton = () => {
  const search = useSessionsReturnSearch();

  return (
    <BackButton
      to={SESSIONS_PATH}
      search={search}
      startIcon={<ArrowBackRoundedIcon />}
    >
      {BACK_TO_SESSIONS_LABEL}
    </BackButton>
  );
};
