import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import { env } from './config/env.js';
import { globalLimiter } from './middleware/rateLimiters.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { router } from './routes/index.js';

export const app = express();

/**
 * Vercel (and every other PaaS) puts a reverse proxy in front of your app, so
 * req.ip would be the proxy's address without this. Rate limiting by IP is
 * meaningless until it is set. `1` = trust exactly one proxy hop — never use
 * `true`, which lets a client spoof X-Forwarded-For and bypass the limiter.
 */
app.set('trust proxy', 1);
app.disable('x-powered-by');

// Lightweight HTTP request logger
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[http] ${req.method} ${req.originalUrl} ${res.statusCode} (${duration}ms)`);
  });
  next();
});

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false
  })
);
app.use(compression());

/** The live portfolio. Always allowed, even if ALLOWED_ORIGINS is not configured. */
const PRODUCTION_ORIGINS = ['https://ronit-parmar-portfolio.vercel.app'];
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

/**
 * Decide whether a browser Origin may call this API.
 *
 * Only the portfolio itself should be able to use the contact form and the
 * Groq-backed assistant from a browser. Allowing every *.vercel.app site would
 * let any other Vercel deployment spend this API's quotas from its visitors'
 * browsers, so instead we allow:
 *  - requests with no Origin (curl, server-to-server, same-origin GETs),
 *  - same-origin requests (covers production and every preview deployment,
 *    because the page and the API are served from the same host),
 *  - the production domain and anything listed in ALLOWED_ORIGINS,
 *  - localhost and file:// ('null') during local development.
 */
export function isAllowedOrigin(
  origin,
  host,
  { nodeEnv = env.NODE_ENV, allowedOrigins = env.ALLOWED_ORIGINS } = {}
) {
  if (!origin) return true;
  if (host && (origin === `https://${host}` || origin === `http://${host}`)) return true;
  if (PRODUCTION_ORIGINS.includes(origin) || allowedOrigins.includes(origin)) return true;
  if (nodeEnv === 'development' && (origin === 'null' || LOCAL_ORIGIN.test(origin))) return true;
  return false;
}

app.use(
  cors((req, callback) => {
    const origin = req.header('Origin');
    const host = req.header('Host');
    if (isAllowedOrigin(origin, host)) {
      return callback(null, { origin: true, methods: ['GET', 'POST'], maxAge: 86400 });
    }
    const err = new Error(`Origin ${origin} is not allowed`);
    err.statusCode = 403;
    return callback(err);
  })
);

app.use(express.json({ limit: '20kb' }));
app.use(globalLimiter);

// Support both /api/* and direct route rewrites from Vercel
app.use('/api', router);
app.use(router);

app.get('/', (req, res) => {
  res.json({ success: true, message: 'Portfolio API. See /api/health.' });
});

app.use(notFound);
app.use(errorHandler);
