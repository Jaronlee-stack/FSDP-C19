'use strict';
/* ASK / Aikido Shinju-Kai server: JSON API under /api/v1 plus the static portals in src/public. */
const path = require('node:path');
const express = require('express');
const cookieParser = require('cookie-parser');
const config = require('./src/config');
const security = require('./src/middleware/security');
const { errorHandler } = require('./src/middleware/error');

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  if (config.trustProxy) app.set('trust proxy', config.trustProxy);

  app.use(security());
  app.use(cookieParser());

  /* Stripe webhook: must receive the RAW body for signature verification, so it is mounted
     BEFORE express.json(). Stripe calls this server-to-server, no auth cookie. */
  app.post(config.API_PREFIX + '/payments/webhook', express.raw({ type: 'application/json' }), require('./src/controllers/paymentWebhookController').handle);

  /* API: JSON only (mutating requests must be application/json: see middleware/requireJson.js) */
  app.use(config.API_PREFIX, express.json({ limit: '100kb' }), require('./src/routes'));

  /* static front end */
  app.use(express.static(path.join(__dirname, 'src', 'public'), { index: 'index.html' }));
  app.get('/', (req, res) => res.redirect(302, '/landingpage/index.html'));

  app.use(errorHandler);
  return app;
}

module.exports = createApp;

if (require.main === module) {
  const app = createApp();
  config.warnings.forEach(w => console.warn('[config] ' + w));
  const server = app.listen(config.PORT, () => {
    const url = `http://localhost:${config.PORT}`;
    console.log(`\n🚀 ASK server running at ${url}`);
    console.log(`📍 API endpoint: ${url}${config.API_PREFIX}`);
    console.log(`📱 Student portal: ${url}/student_portal/login.html`);
    console.log(`👨‍💼 Staff sign-in (instructors & admin): ${url}/admin_portal/signin.html`);
    if (config.FAKE_TODAY) console.log(`⏰ Fake date: ${config.FAKE_TODAY}`);
    console.log('');
  });
  if (process.env.BEN_OUTREACH_ENABLED === 'true') {
    const DAY = 24 * 60 * 60 * 1000;
    const run = () => require('./src/services/benFollowupService').runOutreach()
      .then(s => console.log('[ben] follow-up outreach:', JSON.stringify(s)))
      .catch(e => console.error('[ben] follow-up outreach failed:', e.message));
    setInterval(run, DAY).unref();
  }
  const stop = () => {
    server.close(() => require('./src/config/db').pool.end().finally(() => process.exit(0)));
    server.closeIdleConnections();
    setTimeout(() => { server.closeAllConnections(); process.exit(0); }, 2000).unref();
  };
  for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK']) process.on(sig, stop);
}
