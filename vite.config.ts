import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from "vite-tsconfig-paths";

const AGNES_API_KEY = 'sk-Qo95CYWpSSeaeU7y98C2M6Gvx4Uki8X8IhfY5gxZG6X4WcTY';

// https://vite.dev/config/
export default defineConfig({
  build: {
    sourcemap: 'hidden',
  },
  server: {
    proxy: {
      '/api/text_to_image': {
        target: 'https://trae-api-cn.mchost.guru',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/text_to_image/, '/api/ide/v1/text_to_image'),
        configure: (proxy) => {
          proxy.on('proxyRes', (proxyRes) => {
            const location = proxyRes.headers['location'];
            if (location && (proxyRes.statusCode === 301 || proxyRes.statusCode === 302)) {
              // 重写 Location 头，让浏览器走 CDN 代理
              proxyRes.headers['location'] = '/api/cdn_proxy?url=' + encodeURIComponent(location);
            }
          });
        },
      },
      '/api/cdn_proxy': {
        target: 'https://lf-cdn.trae.com.cn',
        changeOrigin: true,
        rewrite: (path) => {
          const url = new URLSearchParams(path.split('?')[1] || '').get('url') || '';
          const parsed = new URL(url);
          return parsed.pathname + parsed.search;
        },
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => {
            proxyReq.setHeader('host', 'lf-cdn.trae.com.cn');
          });
        },
      },
      '/api/pollinations': {
        target: 'https://image.pollinations.ai',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/pollinations/, ''),
      },
    },
  },
  plugins: [
    react({
      babel: {
        plugins: [
          'react-dev-locator',
        ],
      },
    }),
    tsconfigPaths(),
    {
      name: 'agnes-api-proxy',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          if (!req.url?.startsWith('/api/agnes')) return next();

          console.log('[Agnes Proxy] 收到请求:', req.method, req.url);

          const targetPath = req.url.replace('/api/agnes', '');
          const targetUrl = `https://apihub.agnes-ai.com${targetPath}`;

          try {
            // 读取请求体
            const body = await new Promise<string>((resolve, reject) => {
              const chunks: Buffer[] = [];
              req.on('data', (chunk: Buffer) => chunks.push(chunk));
              req.on('end', () => resolve(Buffer.concat(chunks).toString()));
              req.on('error', reject);
            });

            console.log('[Agnes Proxy] 请求体长度:', body.length);

            const response = await fetch(targetUrl, {
              method: req.method || 'POST',
              headers: {
                'Authorization': `Bearer ${AGNES_API_KEY}`,
                'Content-Type': 'application/json',
              },
              body: body || undefined,
            });

            console.log('[Agnes Proxy] 响应状态:', response.status);

            res.statusCode = response.status;
            res.setHeader('Content-Type', response.headers.get('content-type') || 'application/json');
            res.setHeader('Access-Control-Allow-Origin', '*');

            // 返回响应体
            const responseBuffer = Buffer.from(await response.arrayBuffer());
            res.end(responseBuffer);
          } catch (err: any) {
            console.error('[Agnes Proxy Error]', err.message, err.stack);
            res.statusCode = 502;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: { message: `Proxy error: ${err.message}` } }));
          }
        });
      },
    },
  ],
})
