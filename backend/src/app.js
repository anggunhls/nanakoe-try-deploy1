'use strict';
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const config = require('./config');
const db = require('./db');
const { expireUnpaid } = require('./lib/orders');
const { loadUser, requireAppHeader, errorHandler, ApiError } = require('./middleware/http');

let lastExpireCheck = 0;
async function ensureReady(req, res, next) {
  try {
    await db.migrate();
  } catch (e) {
    return next(e);
  }
  if (Date.now() - lastExpireCheck > 30 * 1000) {
    lastExpireCheck = Date.now();
    try { await expireUnpaid(); } catch (e) { console.error(e); }
  }
  next();
}

const app = express();
app.disable('x-powered-by');
if (config.trustProxy) app.set('trust proxy', 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: config.corsOrigins, credentials: true }));
app.use(rateLimit({ windowMs: 60 * 1000, limit: config.isTest ? 100000 : 400, standardHeaders: 'draft-8', legacyHeaders: false }));
app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/v1', ensureReady);
app.use('/api/v1', require('./routes/orders').callbackRouter);

app.use(express.json({ limit: '50kb' }));
app.use(cookieParser());
app.use(requireAppHeader);
app.use(loadUser);

app.use('/api/v1', require('./routes/public').router);
app.use('/api/v1', require('./routes/orders').router);
app.use('/api/v1', require('./routes/chat').router);
app.use('/api/v1', require('./routes/admin').router);

app.use((req, res, next) => next(new ApiError(404, 'NOT_FOUND', 'Endpoint tidak ditemukan.')));
app.use(errorHandler);

module.exports = app;
