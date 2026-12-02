const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';

if (!baseUrl.startsWith('/')) {
  const url = new URL(baseUrl);

  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('VITE_API_URL must be a relative path or HTTP(S) URL');
  }
}

// Skips ADFS sign-in entirely: everyone is treated as signed in, and the token
// is never checked. Only honored when `VITE_APP_ENV` is `development`, which
// is set in `client/.env` and never passed to the production image build.
const passLoginRequested = import.meta.env.VITE_PASS_LOGIN === 'true';
const passLogin =
  import.meta.env.VITE_APP_ENV === 'development' && passLoginRequested;

if (passLogin) {
  console.warn('VITE_PASS_LOGIN is on: authentication is disabled.');
} else if (passLoginRequested) {
  // Typically an older `client/.env` that predates `VITE_APP_ENV`.
  console.warn(
    'VITE_PASS_LOGIN is ignored: it only works with VITE_APP_ENV=development.',
  );
}

const requireValue = (name: string, value: string | undefined) => {
  // ADFS is never used, so the empty value is only a placeholder for the
  // (inert) user manager settings.
  if (passLogin) {
    return value ?? '';
  }

  if (!value) {
    throw new Error(`${name} is required`);
  }

  return value;
};

// Each variable is named in full: Vite only inlines static references.
const adfs = {
  authority: requireValue(
    'VITE_ADFS_AUTHORITY',
    import.meta.env.VITE_ADFS_AUTHORITY,
  ),
  clientId: requireValue(
    'VITE_ADFS_CLIENT_ID',
    import.meta.env.VITE_ADFS_CLIENT_ID,
  ),
  clientSecret: requireValue(
    'VITE_ADFS_CLIENT_SECRET',
    import.meta.env.VITE_ADFS_CLIENT_SECRET,
  ),
};

export const env = { apiUrl: baseUrl, passLogin, adfs };
