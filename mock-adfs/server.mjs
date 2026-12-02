import { createHash, createHmac, randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';

const TOKEN_TTL_SECONDS = 60 * 60;
const CODE_TTL_SECONDS = 60;
const RANDOM_BYTES = 32;
const MAX_BODY_BYTES = 16_384;
const DEFAULT_GROUP = 't_projectname';
const EMAIL_DOMAIN = 'mock.local';
const CLIENT_REDIRECT_PATH = '/login/auth';
const BASE_PATH = '/adfs';
const DISCOVERY_PATH = `${BASE_PATH}/.well-known/openid-configuration`;
const AUTHORIZE_PATH = `${BASE_PATH}/oauth2/authorize`;
const TOKEN_PATH = `${BASE_PATH}/oauth2/token`;

const encode = (value) =>
  Buffer.from(JSON.stringify(value)).toString('base64url');
const isBlank = (value) => typeof value !== 'string' || !value.trim();

export const createMockAdfsServer = ({
  clientOrigin = 'http://localhost:5173',
  now = Date.now,
} = {}) => {
  // The client doesn't verify signatures, so the key never leaves the process.
  const signingKey = randomBytes(RANDOM_BYTES);
  const codes = new Map();
  const nowSeconds = () => Math.floor(now() / 1000);
  const signToken = (claims) => {
    const data = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(claims)}`;
    const signature = createHmac('sha256', signingKey)
      .update(data)
      .digest('base64url');
    return `${data}.${signature}`;
  };
  const json = (response, status, body, headers = {}) => {
    response.writeHead(status, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...headers,
    });
    response.end(JSON.stringify(body));
  };
  // The browser calls discovery and the token endpoint from the client's origin.
  const cors = { 'Access-Control-Allow-Origin': clientOrigin };
  const readBody = async (request) => {
    let data = '';
    for await (const chunk of request) {
      data += chunk;
      if (Buffer.byteLength(data) > MAX_BODY_BYTES)
        throw new Error('Body too large');
    }
    return data;
  };

  // Returns what is wrong with an authorization request, if anything.
  const findAuthorizationError = (params) => {
    if (isBlank(params.get('client_id'))) return 'client_id is required';
    if (params.get('redirect_uri') !== `${clientOrigin}${CLIENT_REDIRECT_PATH}`)
      return `redirect_uri must be ${clientOrigin}${CLIENT_REDIRECT_PATH}`;
    if (params.get('response_type') !== 'code')
      return 'response_type must be code';
    if (isBlank(params.get('state'))) return 'state is required';
    if (
      isBlank(params.get('code_challenge')) ||
      params.get('code_challenge_method') !== 'S256'
    )
      return 'An S256 code_challenge is required';
    return undefined;
  };

  const issueCode = (params, { username, group }) => {
    const email = username.includes('@')
      ? username
      : `${username}@${EMAIL_DOMAIN}`;
    const name = email.split('@')[0];
    const code = randomBytes(RANDOM_BYTES).toString('base64url');
    codes.set(code, {
      clientId: params.get('client_id'),
      redirectUri: params.get('redirect_uri'),
      challenge: params.get('code_challenge'),
      scope: params.get('scope') ?? '',
      expiresAt: nowSeconds() + CODE_TTL_SECONDS,
      identity: {
        sub: name,
        CheckGroup: group,
        // The client reads the email from index 1.
        unique_name: [`MOCK\\${name}`, email],
      },
    });
    const redirectUrl = new URL(params.get('redirect_uri'));
    redirectUrl.searchParams.set('code', code);
    redirectUrl.searchParams.set('state', params.get('state'));
    return redirectUrl.href;
  };

  const exchangeCode = (params, issuer) => {
    const grant = codes.get(params.get('code'));
    // A code works once, whether or not the exchange succeeds.
    codes.delete(params.get('code'));
    const challenge = createHash('sha256')
      .update(params.get('code_verifier') ?? '')
      .digest('base64url');
    if (
      !grant ||
      grant.expiresAt <= nowSeconds() ||
      grant.clientId !== params.get('client_id') ||
      grant.redirectUri !== params.get('redirect_uri') ||
      grant.challenge !== challenge
    )
      return undefined;
    const issuedAt = nowSeconds();
    const claims = {
      ...grant.identity,
      iss: issuer,
      iat: issuedAt,
      exp: issuedAt + TOKEN_TTL_SECONDS,
    };
    return {
      access_token: signToken(claims),
      id_token: signToken({ ...claims, aud: grant.clientId }),
      token_type: 'Bearer',
      expires_in: TOKEN_TTL_SECONDS,
      scope: grant.scope,
    };
  };

  return createServer(async (request, response) => {
    const url = new URL(request.url ?? '/', 'http://localhost');
    // Taken from the request so the URLs match however the mock is reached.
    const origin = `http://${request.headers.host}`;
    const issuer = `${origin}${BASE_PATH}`;
    try {
      if (request.method === 'GET' && url.pathname === '/health') {
        json(response, 200, { status: 'ok' });
        return;
      }
      if (request.method === 'GET' && url.pathname === DISCOVERY_PATH) {
        json(
          response,
          200,
          {
            issuer,
            authorization_endpoint: `${origin}${AUTHORIZE_PATH}`,
            token_endpoint: `${origin}${TOKEN_PATH}`,
            response_types_supported: ['code'],
            grant_types_supported: ['authorization_code'],
            code_challenge_methods_supported: ['S256'],
          },
          cors,
        );
        return;
      }
      if (request.method === 'GET' && url.pathname === AUTHORIZE_PATH) {
        const message = findAuthorizationError(url.searchParams);
        if (message) {
          json(response, 400, { message });
          return;
        }
        response.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
          'Content-Security-Policy':
            "default-src 'self'; script-src 'self'; style-src 'self'; form-action 'self'; frame-ancestors 'none'",
          'Referrer-Policy': 'no-referrer',
        });
        response.end(
          await readFile(new URL('./login.html', import.meta.url), 'utf8'),
        );
        return;
      }
      if (
        request.method === 'GET' &&
        ['/login.js', '/login.css'].includes(url.pathname)
      ) {
        response.writeHead(200, {
          'Content-Type': url.pathname.endsWith('.js')
            ? 'text/javascript'
            : 'text/css',
          'Cache-Control': 'no-store',
        });
        response.end(
          await readFile(new URL(`.${url.pathname}`, import.meta.url)),
        );
        return;
      }
      if (request.method === 'POST' && url.pathname === AUTHORIZE_PATH) {
        // Credentials are posted to this service from its own page.
        const requestOrigin = request.headers.origin;
        if (
          !requestOrigin ||
          new URL(requestOrigin).host !== request.headers.host
        ) {
          json(response, 403, { message: 'Untrusted origin' });
          return;
        }
        const message = findAuthorizationError(url.searchParams);
        if (message) {
          json(response, 400, { message });
          return;
        }
        const {
          username,
          password,
          group = DEFAULT_GROUP,
        } = JSON.parse(await readBody(request));
        if (isBlank(username) || isBlank(password)) {
          json(response, 400, {
            message: 'Username and password are required',
          });
          return;
        }
        const redirectUrl = issueCode(url.searchParams, {
          username: username.trim(),
          group: String(group).trim(),
        });
        json(response, 200, { redirectUrl });
        return;
      }
      if (request.method === 'POST' && url.pathname === TOKEN_PATH) {
        const params = new URLSearchParams(await readBody(request));
        if (params.get('grant_type') !== 'authorization_code') {
          json(response, 400, { error: 'unsupported_grant_type' }, cors);
          return;
        }
        // Any secret is accepted, like any password, but one must be sent.
        if (isBlank(params.get('client_secret'))) {
          json(response, 401, { error: 'invalid_client' }, cors);
          return;
        }
        const tokens = exchangeCode(params, issuer);
        if (!tokens) {
          json(response, 400, { error: 'invalid_grant' }, cors);
          return;
        }
        json(response, 200, tokens, cors);
        return;
      }
      json(response, 404, { message: 'Not found' });
    } catch {
      json(response, 400, { message: 'Invalid request' });
    }
  });
};

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const port = Number(process.env.MOCK_ADFS_PORT ?? 4000);
  const server = createMockAdfsServer({
    clientOrigin: process.env.CLIENT_ORIGIN,
  });
  server.listen(port, '0.0.0.0', () => {
    console.log(`Mock ADFS listening on port ${port}`);
  });
}
/* global Buffer, console, process, URL, URLSearchParams */
