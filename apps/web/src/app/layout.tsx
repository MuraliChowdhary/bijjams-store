import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { Newsreader, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import { parseStoreSlug, StoreSlug } from '@/lib/store';
import { AppProviders } from '@/components/providers/app-providers';
import { AnnouncementBar } from '@/components/layout/announcement-bar';
import { StorefrontHeader } from '@/components/layout/storefront-header';
import { StorefrontFooter } from '@/components/layout/storefront-footer';
import './globals.css';

const newsreader = Newsreader({
  subsets: ['latin'],
  variable: '--font-newsreader',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Bijjam Farms & Ecoplantix — Unified Organic & Clinical Ayurveda',
  description:
    'Regenerative farm-direct organic foods and FEFO-tracked clinical Ayurvedic formulations.',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headerList = await headers();
  const initialStore: StoreSlug =
    parseStoreSlug(headerList.get('x-store-slug')) ?? 'organic';

  return (
    <html
      lang="en"
      data-store={initialStore}
      className={`${newsreader.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-canvas text-ink font-sans antialiased">
        <AppProviders initialStore={initialStore}>
          <AnnouncementBar />
          <StorefrontHeader />
          <main className="flex-1">{children}</main>
          <StorefrontFooter />
        </AppProviders>
      </body>
    </html>
  );
}
