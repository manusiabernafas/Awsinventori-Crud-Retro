import type { Metadata } from 'next';
import { Pixelify_Sans, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const pixelifySans = Pixelify_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-pixel',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'LvaraInventory — ERP Inventory & Warehouse Management',
  description:
    'Aplikasi web ERP Inventory & Warehouse Management dengan sistem multi-role, analitik gudang mendalam, AI Prompt Bar, serta export laporan Excel dan PDF.',
  openGraph: {
    title: 'LvaraInventory — ERP Inventory & Warehouse Management',
    description:
      'Kelola stok multi-gudang, pergerakan Inbound/Outbound, audit log, serta laporan Excel & PDF secara terstruktur.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LvaraInventory — ERP Inventory & Warehouse Management',
    description:
      'Kelola stok multi-gudang, pergerakan Inbound/Outbound, audit log, serta laporan Excel & PDF secara terstruktur.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${pixelifySans.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="font-sans bg-[#F8FAFC] text-[#0F172A] antialiased selection:bg-[#2563EB] selection:text-white"
      >
        {children}
      </body>
    </html>
  );
}
