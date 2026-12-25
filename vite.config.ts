import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'cache-public-media',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            if (req.url && /\.(png|gif|webp|jpe?g|svg)(\?.*)?$/i.test(req.url)) {
              const origSetHeader = res.setHeader.bind(res);
              res.setHeader = ((name: string, value: number | string | readonly string[]) => {
                if (name.toLowerCase() === 'cache-control') {
                  return origSetHeader(name, 'public, max-age=300');
                }
                return origSetHeader(name, value);
              }) as typeof res.setHeader;
              origSetHeader('Cache-Control', 'public, max-age=300');
            }
            next();
          });
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
