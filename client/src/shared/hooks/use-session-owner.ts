import { getUsername } from '@/core/auth/utils/get-username';
import { selectAccessToken, useSession } from '@/lib/store';

/** The signed-in user's name, sent as the owner of sessions they create. */
export const useSessionOwner = () => getUsername(useSession(selectAccessToken));
