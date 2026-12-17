import fs from 'node:fs';
import path from 'node:path';
import { createServer, preview } from 'vite';

const port = Number(process.env.PORT) || 3000;
const distIndexPath = path.resolve(import.meta.dirname, 'dist', 'index.html');

async function startServer() {
  if (fs.existsSync(distIndexPath)) {
    const previewServer = await preview({
      configFile: path.resolve(import.meta.dirname, 'vite.config.ts'),
      preview: {
        port,
        host: '0.0.0.0',
        allowedHosts: true,
      },
    });
    previewServer.printUrls();
    return;
  }

  const devServer = await createServer({
    configFile: path.resolve(import.meta.dirname, 'vite.config.ts'),
    server: {
      port,
      host: '0.0.0.0',
      allowedHosts: true,
    },
  });
  await devServer.listen();
  devServer.printUrls();
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
