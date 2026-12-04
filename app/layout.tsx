import type { Metadata, Viewport } from 'next';
import './globals.css';
import PWARegister from '@/components/PWARegister';

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export const metadata: Metadata = {
  title: 'Familie Schermtijd',
  description: 'Totaaloverzicht van de schermtijd van alle apparaten per kind',
  manifest: `${base}/manifest.webmanifest`,
};

export const viewport: Viewport = {
  themeColor: '#2563eb',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl">
      <body>
        {children}
        <PWARegister />
      </body>
    </html>
  );
}
