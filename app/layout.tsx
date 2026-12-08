import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Һүҙлек — башкирский язык',
  description: 'Русско-башкирский переводчик и школа башкирского языка',
  applicationName: 'Һүҙлек',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Һүҙлек' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f7f8f5' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>{children}</body></html>;
}
