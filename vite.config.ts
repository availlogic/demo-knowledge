/// <reference types="vitest" />
import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { onRequestPost as askHandler } from './functions/api/ask';

function apiDevPlugin(): Plugin {
  return {
    name: 'api-dev-plugin',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const reqUrl = req.url || '';
        if (reqUrl.startsWith('/api/ask') && req.method === 'POST') {
          try {
            const buffers: Buffer[] = [];
            for await (const chunk of req) {
              buffers.push(chunk);
            }
            const bodyStr = Buffer.concat(buffers).toString('utf-8');

            const mockContext = {
              request: new Request('http://localhost/api/ask', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: bodyStr,
              }),
              env: {},
            };

            const response = await askHandler(mockContext as any);
            res.statusCode = response.status;
            res.setHeader('Content-Type', 'application/json');
            const resText = await response.text();
            res.end(resText);
          } catch (err) {
            console.error('Dev API Error:', err);
            res.statusCode = 500;
            res.end(JSON.stringify({ error: 'Internal Server Error' }));
          }
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), apiDevPlugin()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    exclude: ['tests/e2e/**'],
  },
});
