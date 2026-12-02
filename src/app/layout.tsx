import type { Metadata } from 'next';
import { Outfit, Plus_Jakarta_Sans, Noto_Sans_Bengali } from 'next/font/google';
import localFont from 'next/font/local';
import './globals.css';
import { LanguageProvider } from '@/i18n/LanguageContext';
import { StoreProvider } from '@/context/StoreContext';
import { MotionProvider } from '@/components/providers/MotionProvider';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-outfit',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
});

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ['bengali'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-bengali',
});

const kalpurush = localFont({
  src: './fonts/kalpurush.woff2',
  weight: '400',
  display: 'swap',
  variable: '--font-kalpurush',
});

export const metadata: Metadata = {
  title: 'Osudhpati',
  description: 'Pharmacy counter expiry, return, and stock register.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${plusJakarta.variable} ${notoSansBengali.variable} ${kalpurush.variable} antialiased`}
    >
      <body className="min-h-screen bg-canvas text-fern-950 font-sans">
        <LanguageProvider>
          <MotionProvider>
            <StoreProvider>{children}</StoreProvider>
          </MotionProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
