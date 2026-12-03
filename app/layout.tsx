import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Familie Schermtijd',
  description: 'Totaaloverzicht van de schermtijd van alle apparaten per kind',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl">
      <body>{children}</body>
    </html>
  );
}
