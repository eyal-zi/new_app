import { createHash, randomBytes } from 'node:crypto';
import type { Server } from 'node:http';

const CLIENT_ORIGIN = 'http://localhost:5173';
const CLIENT_ID = 'mock-client-id';
const REDIRECT_URI = `${CLIENT_ORIGIN}/login/auth`;

export const startMockAdfs = async () => {
  const modulePath = '../../mock-adfs/server.mjs';
  const { createMockAdfsServer } = (await import(modulePath)) as {
    createMockAdfsServer: (options: { clientOrigin: string }) => Server;
  };
  const server = createMockAdfsServer({ clientOrigin: CLIENT_ORIGIN });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();

  if (!address || typeof address === 'string') {
    throw new Error('Missing mock provider port');
  }

  const origin = `http://127.0.0.1:${address.port}`;
  return {
    token: async (username = 'mock.adfs') => {
      const verifier = randomBytes(32).toString('base64url');
      const query = new URLSearchParams({
        client_id: CLIENT_ID,
        redirect_uri: REDIRECT_URI,
        response_type: 'code',
        scope: 'openid profile',
        state: randomBytes(16).toString('hex'),
        code_challenge: createHash('sha256')
          .update(verifier)
          .digest('base64url'),
        code_challenge_method: 'S256',
      });
      const login = await fetch(`${origin}/adfs/oauth2/authorize?${query}`, {
        method: 'POST',
        headers: { Origin: origin, 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password: 'mock-password' }),
      });

      if (!login.ok) {
        throw new Error('Mock provider login failed');
      }

      const { redirectUrl } = (await login.json()) as { redirectUrl: string };
      const exchange = await fetch(`${origin}/adfs/oauth2/token`, {
        method: 'POST',
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code: new URL(redirectUrl).searchParams.get('code') ?? '',
          code_verifier: verifier,
          redirect_uri: REDIRECT_URI,
          client_id: CLIENT_ID,
          client_secret: 'mock-client-secret',
        }),
      });

      if (!exchange.ok) {
        throw new Error('Mock provider token exchange failed');
      }

      const data = (await exchange.json()) as { access_token: string };
      return data.access_token;
    },
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
        server.closeAllConnections();
      }),
  };
};
