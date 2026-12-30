const log = require('loglevel');
const { createRemoteJWKSet, jwtVerify } = require('jose');
const HttpError = require('./HttpError');

let jwks;

const getJWKS = () => {
  if (!jwks) {
    jwks = createRemoteJWKSet(
      new URL(
        `${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}/protocol/openid-connect/certs`,
      ),
    );
  }
  return jwks;
};

// Off until KEYCLOAK_URL is set, so the code can deploy before the env var.
const keycloakAuth = async (req, _res, next) => {
  if (!process.env.KEYCLOAK_URL) return next();

  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw new HttpError(401, 'Missing or invalid Authorization header');
  }

  let payload;
  try {
    ({ payload } = await jwtVerify(authHeader.slice(7), getJWKS(), {
      issuer: `${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}`,
    }));
  } catch (e) {
    log.warn('keycloak rejected a token:', e.message);
    throw new HttpError(401, 'Invalid or expired token');
  }

  const expectedClient = process.env.KEYCLOAK_CLIENT_EXPECTED_CLIENT_ID;
  if (expectedClient && payload.azp !== expectedClient) {
    throw new HttpError(401, 'Invalid token client');
  }

  return next();
};

module.exports = keycloakAuth;
