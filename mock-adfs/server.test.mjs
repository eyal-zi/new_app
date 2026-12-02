import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import test from 'node:test';

import { createMockAdfsServer } from './server.mjs';

const clientOrigin = 'http://localhost:5173';
const redirectUri = `${clientOrigin}/login/auth`;
const verifier = 'v'.repeat(43);
const authorizationRequest = {
  client_id: 'client',
  redirect_uri: redirectUri,
  response_type: 'code',
  scope: 'openid profile',
  state: 'the-state',
  code_challenge: createHash('sha256').update(verifier).digest('base64url'),
  code_challenge_method: 'S256',
};
const decode = (token) =>
  JSON.parse(Buffer.from(token.split('.')[1], 'base64url'));

const withProvider = async (run, options) => {
  const server = createMockAdfsServer(options);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = `http://127.0.0.1:${server.address().port}`;
  const authorizeUrl = (changes) =>
    `${origin}/adfs/oauth2/authorize?${new URLSearchParams({
      ...authorizationRequest,
      ...changes,
    })}`;
  const login = (body = {}, headers = {}) =>
    fetch(authorizeUrl(), {
      method: 'POST',
      headers: {
        Origin: origin,
        'Content-Type': 'application/json',
        ...headers,
      },
      body: JSON.stringify({
        username: 'tester',
        password: 'private-password',
        ...body,
      }),
    });
  const getCode = async (body) => {
    const { redirectUrl } = await (await login(body)).json();
    return new URL(redirectUrl).searchParams.get('code');
  };
  const exchange = (code, changes = {}) =>
    fetch(`${origin}/adfs/oauth2/token`, {
      method: 'POST',
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        code_verifier: verifier,
        redirect_uri: redirectUri,
        client_id: 'client',
        client_secret: 'secret',
        ...changes,
      }),
    });
  try {
    await run({ origin, authorizeUrl, login, getCode, exchange });
  } finally {
    server.closeAllConnections();
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
};

test('publishes its endpoints to the client origin', async () => {
  await withProvider(async ({ origin }) => {
    const response = await fetch(
      `${origin}/adfs/.well-known/openid-configuration`,
    );
    assert.equal(response.status, 200);
    assert.equal(
      response.headers.get('access-control-allow-origin'),
      clientOrigin,
    );
    const metadata = await response.json();
    assert.equal(metadata.issuer, `${origin}/adfs`);
    assert.equal(
      metadata.authorization_endpoint,
      `${origin}/adfs/oauth2/authorize`,
    );
    assert.equal(metadata.token_endpoint, `${origin}/adfs/oauth2/token`);
  });
});

test('serves the login form for a valid authorization request', async () => {
  await withProvider(async ({ authorizeUrl }) => {
    const response = await fetch(authorizeUrl());
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, /type="password"/);
    assert.match(html, /value="t_projectname"/);
  });
});

test('rejects invalid authorization requests', async () => {
  await withProvider(async ({ authorizeUrl }) => {
    for (const changes of [
      { client_id: '' },
      { redirect_uri: 'https://attacker.example/login' },
      { response_type: 'token' },
      { state: '' },
      { code_challenge: '' },
      { code_challenge_method: 'plain' },
    ]) {
      const response = await fetch(authorizeUrl(changes));
      assert.equal(response.status, 400, JSON.stringify(changes));
    }
  });
});

test('redirects back with a code and the original state', async () => {
  await withProvider(async ({ login }) => {
    const response = await login();
    assert.equal(response.status, 200);
    const redirectUrl = new URL((await response.json()).redirectUrl);
    assert.equal(redirectUrl.origin + redirectUrl.pathname, redirectUri);
    assert.equal(redirectUrl.searchParams.get('state'), 'the-state');
    assert.ok(redirectUrl.searchParams.get('code'));
  });
});

test('exchanges a code for a one-hour token with the expected claims', async () => {
  const now = () => 1_000_000_000;
  await withProvider(
    async ({ getCode, exchange }) => {
      const response = await exchange(await getCode());
      assert.equal(response.status, 200);
      assert.equal(
        response.headers.get('access-control-allow-origin'),
        clientOrigin,
      );
      const tokens = await response.json();
      assert.equal(tokens.token_type, 'Bearer');
      assert.equal(tokens.expires_in, 3600);
      const claims = decode(tokens.access_token);
      assert.equal(claims.exp, 1_000_000 + 3600);
      assert.equal(claims.CheckGroup, 't_projectname');
      assert.deepEqual(claims.unique_name, [
        'MOCK\\tester',
        'tester@mock.local',
      ]);
      assert.equal(claims.password, undefined);
      assert.equal(decode(tokens.id_token).sub, claims.sub);
      assert.equal(decode(tokens.id_token).aud, 'client');
    },
    { now },
  );
});

test('uses the chosen group, and an email username as the email', async () => {
  await withProvider(async ({ getCode, exchange }) => {
    const code = await getCode({
      username: 'jane.doe@example.com',
      group: 'other_group',
    });
    const claims = decode((await (await exchange(code)).json()).access_token);
    assert.equal(claims.CheckGroup, 'other_group');
    assert.equal(claims.unique_name[1], 'jane.doe@example.com');
  });
});

test('accepts a code only once, with the matching request values', async () => {
  await withProvider(async ({ getCode, exchange }) => {
    const code = await getCode();
    assert.equal((await exchange(code)).status, 200);
    assert.equal((await exchange(code)).status, 400);

    for (const changes of [
      { code_verifier: 'x'.repeat(43) },
      { client_id: 'other' },
      { redirect_uri: `${clientOrigin}/other` },
      { grant_type: 'password' },
    ]) {
      const response = await exchange(await getCode(), changes);
      assert.equal(response.status, 400, JSON.stringify(changes));
    }

    assert.equal(
      (await exchange(await getCode(), { client_secret: '' })).status,
      401,
    );
  });
});

test('rejects an expired code', async () => {
  let time = 0;
  await withProvider(
    async ({ getCode, exchange }) => {
      const code = await getCode();
      time += 61_000;
      assert.equal((await exchange(code)).status, 400);
    },
    { now: () => time },
  );
});

test('rejects blank credentials and foreign login origins', async () => {
  await withProvider(async ({ login }) => {
    assert.equal((await login({ username: '' })).status, 400);
    assert.equal((await login({ password: '   ' })).status, 400);
    assert.equal(
      (await login({}, { Origin: 'https://attacker.example' })).status,
      403,
    );
  });
});
/* global Buffer, fetch, URL, URLSearchParams */
