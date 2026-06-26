import { Lora, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const display = Lora({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['500', '600', '700'],
});

const body = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['400', '500', '600'],
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['400', '500'],
});

export const metadata = {
  title: 'Ridgeway College — Campus Registry',
  description: 'College management system for students, faculty, and administration.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body className="font-body bg-parchment text-ink min-h-screen">{children}</body>
    </html>
  );
}
