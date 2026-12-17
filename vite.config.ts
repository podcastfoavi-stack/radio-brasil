import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, Plugin } from 'vite';
import {
  registerFotmobAndMediaProxy,
  registerRadioMetadata,
  registerTeamCrestResolver,
  registerExternalServices,
} from './server/api-middlewares';

function apiBridgePlugin(
  name: string,
  attach: (target: any) => void,
  passFullServer: boolean = false
): Plugin {
  return {
    name,
    configureServer(server) {
      attach(passFullServer ? server : server.middlewares);
    },
    configurePreviewServer(server) {
      attach(passFullServer ? server : server.middlewares);
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      apiBridgePlugin('fotmob-media-proxy', registerFotmobAndMediaProxy),
      apiBridgePlugin('radio-metadata-recognizer', (s) => registerRadioMetadata(s, { isServerless: false }), true),
      apiBridgePlugin('team-crest-resolver', registerTeamCrestResolver),
      apiBridgePlugin('external-services-proxy', registerExternalServices),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    preview: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
    },
  };
});
