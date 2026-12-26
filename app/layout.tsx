import type { Metadata, Viewport } from 'next';
import '@fontsource/raleway/500.css';
import '@fontsource/raleway/600.css';
import '@fontsource/bodoni-moda/500.css';
import '@fontsource/source-code-pro/400.css';
import { brand } from '@/lib/brand';
import './style.css';

export const metadata: Metadata = { title: `${brand.name} · Wedding gallery (demo)`, robots: { index: false, follow: false } };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0E0E10' };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
