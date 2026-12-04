import { writeFileSync } from 'fs';

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const manifest = {
  name: 'Familie Schermtijd',
  short_name: 'Schermtijd',
  description: 'Totaaloverzicht van de schermtijd van alle apparaten per kind',
  start_url: `${base}/`,
  scope: `${base}/`,
  display: 'standalone',
  background_color: '#f4f6fa',
  theme_color: '#2563eb',
  lang: 'nl',
  icons: [
    { src: `${base}/icons/icon-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: `${base}/icons/icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
    {
      src: `${base}/icons/icon-maskable-512.png`,
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable',
    },
  ],
};

writeFileSync(
  new URL('../public/manifest.webmanifest', import.meta.url),
  JSON.stringify(manifest, null, 2) + '\n',
);
console.log(`manifest.webmanifest geschreven (basePath: "${base}")`);
