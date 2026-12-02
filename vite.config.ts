import react from '@vitejs/plugin-react';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/**
 * Development only: POST a data-URL image to /__shot?name=foo and it is written to
 * .cache/shots/foo.jpg.  Used to check renders when browser screenshots are unavailable.
 */
function devShots(): Plugin {
  return {
    name: 'dev-shots',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__shot', (request, response) => {
        const name = (new URL(request.url ?? '', 'http://x').searchParams.get('name') ?? 'shot').replace(/[^a-z0-9_-]/gi, '');
        const chunks: Buffer[] = [];
        request.on('data', (chunk: Buffer) => chunks.push(chunk));
        request.on('end', () => {
          const base64 = Buffer.concat(chunks).toString('utf8').replace(/^data:image\/\w+;base64,/, '');
          const directory = join(process.cwd(), '.cache', 'shots');
          mkdirSync(directory, { recursive: true });
          writeFileSync(join(directory, `${name}.jpg`), Buffer.from(base64, 'base64'));
          response.end('ok');
        });
      });
    },
  };
}

export default defineConfig({
  // Relative base so the built site works from any sub-path on a static host.
  base: './',
  plugins: [react(), devShots()],
  server: { port: 5199, strictPort: true },
  preview: { port: 5198, strictPort: true },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'pipeline/**/*.test.ts'],
  },
});
