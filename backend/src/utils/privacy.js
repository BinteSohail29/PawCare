'use strict';
/**
 * Visitor identification without storing identifying data.
 * The raw IP address is never written anywhere — only an HMAC of it, keyed by
 * a server-side salt, which is enough to rate limit and spot abuse while
 * remaining useless if the database leaks.
 */
const crypto = require('crypto');
const config = require('../config');

function hashIp(ip) {
  if (!ip) return null;
  return crypto
    .createHmac('sha256', config.privacy.ipSalt)
    .update(String(ip))
    .digest('hex')
    .slice(0, 32);
}

/** Client IP, honouring X-Forwarded-For only when TRUST_PROXY is enabled. */
function clientIp(req) {
  return req.ip || req.connection?.remoteAddress || null;
}

const ipHashOf = (req) => hashIp(clientIp(req));

/** Truncated UA string, or null when UA storage is switched off. */
function userAgentOf(req) {
  if (!config.privacy.storeUserAgent) return null;
  const ua = req.get('user-agent');
  return ua ? ua.slice(0, 255) : null;
}

module.exports = { hashIp, clientIp, ipHashOf, userAgentOf };
