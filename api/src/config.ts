import { LOG_LEVELS } from './common/logger.js';
import { ENV_KEYS } from './envKeys.constants.js';

const DEFAULT_PORT = 3000;
const MIN_PORT = 1;
const MAX_PORT = 65535;
const REQUIRED_ENV_KEYS = [ENV_KEYS.DATABASE_URL, ENV_KEYS.CLIENT_ORIGIN];
const DATABASE_PROTOCOLS = ['postgres:', 'postgresql:'];
const HTTP_PROTOCOLS = ['http:', 'https:'];
const NODE_ENVIRONMENTS = ['development', 'test', 'production'];

export const validateEnv = (env: Record<string, unknown>) => {
  for (const key of REQUIRED_ENV_KEYS) {
    if (typeof env[key] !== 'string' || !env[key]) {
      throw new Error(key + ' is required');
    }
  }

  const port = Number(env[ENV_KEYS.PORT] ?? DEFAULT_PORT);

  if (!Number.isInteger(port) || port < MIN_PORT || port > MAX_PORT) {
    throw new Error('Invalid PORT');
  }

  const databaseUrl = new URL(String(env[ENV_KEYS.DATABASE_URL]));

  if (!DATABASE_PROTOCOLS.includes(databaseUrl.protocol)) {
    throw new Error('DATABASE_URL must use PostgreSQL');
  }

  const origin = new URL(String(env[ENV_KEYS.CLIENT_ORIGIN]));

  if (
    !HTTP_PROTOCOLS.includes(origin.protocol) ||
    origin.origin !== env[ENV_KEYS.CLIENT_ORIGIN]
  ) {
    throw new Error(
      'CLIENT_ORIGIN must be an HTTP origin without a trailing slash',
    );
  }

  const nodeEnv = String(env[ENV_KEYS.NODE_ENV] ?? 'development');

  if (!NODE_ENVIRONMENTS.includes(nodeEnv)) {
    throw new Error('Invalid NODE_ENV');
  }

  if (nodeEnv === 'production' && origin.protocol !== 'https:') {
    throw new Error('Production CLIENT_ORIGIN must use HTTPS');
  }

  const logFormat =
    env[ENV_KEYS.LOG_FORMAT] ?? (nodeEnv === 'production' ? 'ecs' : 'pretty');

  if (logFormat !== 'pretty' && logFormat !== 'ecs') {
    throw new Error('LOG_FORMAT must be pretty or ecs');
  }

  const logLevel = env[ENV_KEYS.LOG_LEVEL] ?? 'info';

  if (typeof logLevel !== 'string' || !Object.hasOwn(LOG_LEVELS, logLevel)) {
    throw new Error('Invalid LOG_LEVEL');
  }

  const serviceName = env[ENV_KEYS.LOG_SERVICE_NAME] ?? 'api';

  if (typeof serviceName !== 'string' || !serviceName.trim()) {
    throw new Error('LOG_SERVICE_NAME must be a nonblank string');
  }

  return {
    ...env,
    [ENV_KEYS.LOG_FORMAT]: logFormat,
    [ENV_KEYS.LOG_LEVEL]: logLevel,
    [ENV_KEYS.LOG_SERVICE_NAME]: serviceName,
    [ENV_KEYS.NODE_ENV]: nodeEnv,
    [ENV_KEYS.PORT]: port,
  };
};
