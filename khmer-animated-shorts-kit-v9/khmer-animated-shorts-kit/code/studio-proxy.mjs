import http from 'node:http';
import net from 'node:net';
import {spawn} from 'node:child_process';
import path from 'node:path';
import {buildPack, latestEpisode} from './tools/pack.mjs';

const episode = () => process.env.VIDEO || latestEpisode();

const LISTEN_HOST = '0.0.0.0';
const LISTEN_PORT = Number(process.env.PORT) || 3000;
const STUDIO_PORT = LISTEN_PORT === 3001 ? 3002 : 3001;
const STUDIO_HOST = '127.0.0.1';

const cliEntry = path.resolve(process.cwd(), 'node_modules/@remotion/cli/remotion-cli.js');
const studio = spawn(
  process.execPath,
  [cliEntry, 'studio', 'src/index.ts', `--port=${STUDIO_PORT}`, '--ipv4', '--no-open'],
  {
    stdio: 'inherit',
    env: {...process.env, PORT: String(STUDIO_PORT), VIDEO: episode() ?? '02_still_test', REMOTION_LOOK: process.env.REMOTION_LOOK || 'full'},
  },
);

const shutdown = (signal = 'SIGTERM') => {
  if (!studio.killed) {
    studio.kill(signal);
  }
  process.exit(0);
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
studio.on('error', (err) => {
  console.error('Failed to start Remotion Studio:', err);
  process.exit(1);
});
studio.on('exit', (code) => process.exit(code ?? 0));

function firstHeader(value) {
  if (!value) return '';
  return String(value).split(',')[0].trim();
}

function isAllowedProxyOrigin(originHost, headers) {
  const host = firstHeader(headers.host);
  const fwdHost = firstHeader(headers['x-forwarded-host']);
  if (fwdHost && fwdHost.toLowerCase() === originHost.toLowerCase()) return true;
  if (host && host.toLowerCase() === originHost.toLowerCase()) return true;
  if (process.env.APP_URL) {
    try {
      if (new URL(process.env.APP_URL).host.toLowerCase() === originHost.toLowerCase()) {
        return true;
      }
    } catch {
      // Ignore malformed APP_URL
    }
  }
  // Behind AI Studio Cloud Run proxy, Host may be rewritten to localhost/127.0.0.1 without X-Forwarded-Host.
  const isLocalHost = host.startsWith('localhost') || host.startsWith('127.0.0.1');
  if (isLocalHost && originHost.toLowerCase().endsWith('.run.app')) return true;
  return false;
}

function buildUpstreamHeaders(reqHeaders) {
  const headers = {...reqHeaders};
  const origin = headers.origin;
  if (typeof origin === 'string') {
    try {
      const originUrl = new URL(origin);
      if (isAllowedProxyOrigin(originUrl.host, headers)) {
        headers.host = originUrl.host;
      }
    } catch {
      // Leave headers untouched so Remotion rejects malformed origins
    }
  }
  return headers;
}

const BUTTON = '<a href="/download" download style="position:fixed;right:12px;bottom:12px;z-index:99999;padding:12px 18px;border-radius:8px;background:#e8823c;color:#fff;font:bold 15px sans-serif;text-decoration:none">ទាញយករឿងនេះ (ZIP)</a>';

const server = http.createServer((req, res) => {
  if (req.url === '/download') {
    try {
      const video = episode();
      if (!video) throw new Error('no episode yet');
      const zip = buildPack(video);
      res.writeHead(200, {'content-type': 'application/zip', 'content-disposition': `attachment; filename="${video}.zip"`, 'content-length': zip.length});
      res.end(zip);
    } catch (err) {
      res.writeHead(404, {'content-type': 'text/plain; charset=utf-8'});
      res.end(String(err.message));
    }
    return;
  }
  const headers = buildUpstreamHeaders(req.headers);
  delete headers['accept-encoding'];
  const upstreamReq = http.request(
    {hostname: STUDIO_HOST, port: STUDIO_PORT, path: req.url, method: req.method, headers},
    (upstreamRes) => {
      if (!String(upstreamRes.headers['content-type']).startsWith('text/html')) {
        res.writeHead(upstreamRes.statusCode ?? 502, upstreamRes.headers);
        upstreamRes.pipe(res, {end: true});
        return;
      }
      const chunks = [];
      upstreamRes.on('data', (c) => chunks.push(c));
      upstreamRes.on('end', () => {
        const html = Buffer.from(Buffer.concat(chunks).toString('utf8').replace('</body>', BUTTON + '</body>'));
        const out = {...upstreamRes.headers, 'content-length': html.length};
        delete out['transfer-encoding'];
        res.writeHead(upstreamRes.statusCode ?? 200, out);
        res.end(html);
      });
    },
  );
  upstreamReq.on('error', () => {
    if (!res.headersSent) res.writeHead(503, {'content-type': 'text/plain; charset=utf-8', 'retry-after': '1'});
    res.end('Remotion Studio is starting...');
  });
  req.pipe(upstreamReq, {end: true});
});

server.on('upgrade', (req, socket, head) => {
  const upstream = net.connect(STUDIO_PORT, STUDIO_HOST, () => {
    const headers = buildUpstreamHeaders(req.headers);
    const lines = [`${req.method} ${req.url} HTTP/${req.httpVersion}`];
    for (const [k, v] of Object.entries(headers)) {
      if (v === undefined) continue;
      if (Array.isArray(v)) {
        for (const item of v) lines.push(`${k}: ${item}`);
      } else {
        lines.push(`${k}: ${v}`);
      }
    }
    upstream.write(`${lines.join('\r\n')}\r\n\r\n`);
    if (head && head.length) upstream.write(head);
    upstream.pipe(socket);
    socket.pipe(upstream);
  });

  upstream.on('error', () => socket.destroy());
  socket.on('error', () => upstream.destroy());
});

server.listen(LISTEN_PORT, LISTEN_HOST, () => {
  console.log(`Remotion Studio proxy listening on http://${LISTEN_HOST}:${LISTEN_PORT} -> ${STUDIO_HOST}:${STUDIO_PORT}`);
});
