import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { localDbPlugin } from './localDbPlugin.js';

/**
 * Custom Vite middleware that proxies `/proxy?url=https://...` to the Colab Pinggy backend,
 * injecting `X-Pinggy-No-Screen: true`, CORS headers, and forwarding HTTP `Range` for MP4 seeking.
 */
function pinggyProxyPlugin() {
  const registerProxy = (middlewares) => {
    middlewares.use('/proxy', async (req, res) => {
      try {
        const parsed = new URL(req.url, 'http://localhost');
        const target = parsed.searchParams.get('url') || '';
        if (!target.startsWith('http://') && !target.startsWith('https://')) {
          res.statusCode = 400;
          res.end('Missing ?url=https://...');
          return;
        }

        const chunks = [];
        if (req.method === 'POST' || req.method === 'PUT') {
          for await (const chunk of req) chunks.push(chunk);
        }
        const body = chunks.length ? Buffer.concat(chunks) : undefined;

        const headers = {
          'X-Pinggy-No-Screen': 'true',
          'User-Agent': 'BakabaStudio-ViteProxy/1.0',
        };
        if (req.headers['content-type']) headers['Content-Type'] = req.headers['content-type'];
        if (req.headers['range']) headers['Range'] = req.headers['range'];

        const upstream = await fetch(target, {
          method: req.method,
          headers,
          body,
        });

        res.statusCode = upstream.status;
        for (const h of ['content-type', 'content-range', 'accept-ranges', 'content-length']) {
          const val = upstream.headers.get(h);
          if (val) res.setHeader(h, val);
        }
        res.setHeader('Access-Control-Allow-Origin', '*');

        const arrBuf = await upstream.arrayBuffer();
        res.end(Buffer.from(arrBuf));
      } catch (err) {
        res.statusCode = 502;
        res.setHeader('Content-Type', 'text/plain');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.end(String(err?.message || err));
      }
    });
  };

  return {
    name: 'kaba-pinggy-proxy',
    configureServer(server) {
      registerProxy(server.middlewares);
    },
    configurePreviewServer(server) {
      registerProxy(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), pinggyProxyPlugin(), localDbPlugin()],
});
