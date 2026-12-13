'use strict';
/** Minimal structured logger — one JSON line per event in production. */
const config = require('./config');

const write = (level, msg, extra) => {
  if (config.logging.silent) return;
  const payload = { t: new Date().toISOString(), level, msg, ...(extra || {}) };
  const line = config.isProd ? JSON.stringify(payload) : `[${level}] ${msg}` +
    (extra ? ' ' + JSON.stringify(extra) : '');
  (level === 'error' ? console.error : console.log)(line);
};

module.exports = {
  info:  (m, e) => write('info', m, e),
  warn:  (m, e) => write('warn', m, e),
  error: (m, e) => write('error', m, e),
  debug: (m, e) => { if (!config.isProd) write('debug', m, e); },
};
