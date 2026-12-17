/// <reference types="node" />
import { registerAllApiMiddlewares } from './api-middlewares';

export const config = {
  api: {
    bodyParser: false,
  },
};

type MiddlewareFn = (req: any, res: any, next: (err?: any) => void) => any;

const stack: MiddlewareFn[] = [];
let initError = '';

const middlewareHost = {
  use(fn: MiddlewareFn) {
    stack.push(fn);
  },
};

middlewareHost.use((req: any, _res: any, next: any) => {
  try {
    const urlObj = new URL(req.url || '/', 'http://localhost');
    const apiPath = urlObj.searchParams.get('__api_path');
    if (apiPath !== null) {
      urlObj.searchParams.delete('__api_path');
      const cleaned = apiPath.replace(/^\/+/, '');
      const qs = urlObj.searchParams.toString();
      req.url = `/api/${cleaned}${qs ? `?${qs}` : ''}`;
    } else if (urlObj.pathname === '/api/index' || urlObj.pathname === '/api') {
      req.url = '/api/health';
    }
  } catch {}
  next();
});

middlewareHost.use((req: any, res: any, next: any) => {
  if (req.url && req.url.split('?')[0] === '/api/health') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.end(
      JSON.stringify({
        ok: true,
        runtime: 'vercel-cjs',
        initError: initError || null,
        now: Date.now(),
      })
    );
    return;
  }
  next();
});

try {
  registerAllApiMiddlewares(middlewareHost, { isServerless: true });
} catch (err: any) {
  initError = err?.stack || err?.message || String(err);
}

middlewareHost.use((req: any, res: any) => {
  if (!res.writableEnded && !res.finished) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: 'Not found', path: req.url }));
  }
});

export default async function handler(req: any, res: any): Promise<void> {
  try {
    let idx = 0;
    const isDone = () => Boolean(res.writableEnded || res.finished);
    const runNext = async (err?: any): Promise<void> => {
      if (err) {
        if (!isDone()) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: err?.message || 'Internal server error' }));
        }
        return;
      }
      if (isDone() || idx >= stack.length) return;
      const fn = stack[idx++];
      let nextCalled = false;
      await new Promise<void>((resolve) => {
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          if (typeof res.off === 'function') {
            res.off('finish', finish);
            res.off('close', finish);
          } else if (typeof res.removeListener === 'function') {
            res.removeListener('finish', finish);
            res.removeListener('close', finish);
          }
          resolve();
        };
        if (!isDone() && typeof res.once === 'function') {
          res.once('finish', finish);
          res.once('close', finish);
        }
        const next = (nextErr?: any) => {
          if (nextCalled) return;
          nextCalled = true;
          if (typeof res.off === 'function') {
            res.off('finish', finish);
            res.off('close', finish);
          } else if (typeof res.removeListener === 'function') {
            res.removeListener('finish', finish);
            res.removeListener('close', finish);
          }
          void runNext(nextErr).then(finish, finish);
        };
        try {
          const ret = fn(req, res, next);
          if (ret && typeof ret.then === 'function') {
            ret.then(
              () => {
                if (!nextCalled && isDone()) finish();
              },
              (e: any) => {
                if (!nextCalled) next(e);
                else finish();
              }
            );
          } else if (!nextCalled && isDone()) {
            finish();
          }
        } catch (syncErr) {
          if (!nextCalled) next(syncErr);
          else finish();
        }
      });
    };
    await runNext();
  } catch (fatalErr: any) {
    if (!res.writableEnded && !res.finished) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: fatalErr?.message || 'Fatal handler error' }));
    }
  }
}
