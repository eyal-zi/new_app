import { UserManager, type UserManagerSettings } from 'oidc-client-ts';

import { env } from '@/lib/env';
import { useSession } from '@/lib/store';

import { ADFS_RESPONSE_TYPE, ADFS_SCOPE, LOGIN_CALLBACK_PATH } from './consts';

const authConfig: UserManagerSettings = {
  authority: env.adfs.authority,
  client_id: env.adfs.clientId,
  client_secret: env.adfs.clientSecret,
  redirect_uri: new URL(LOGIN_CALLBACK_PATH, window.location.origin).href,
  scope: ADFS_SCOPE,
  response_type: ADFS_RESPONSE_TYPE,
  loadUserInfo: false,
};

export const userManager = new UserManager(authConfig);

// Also covers the library's silent renewals, which replace the token.
userManager.events.addUserLoaded((user) => {
  useSession.getState().setToken(user.access_token);
});
