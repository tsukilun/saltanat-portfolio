import type { Metadata, Viewport } from 'next';
import './globals.css';
import {sitePath} from '../lib/sitePath';

export const metadata: Metadata = {
  title: 'Saltanat Tlegen — AI developer',
  description: 'Салтанат Тлеген. Фронтенд, AI-пайплайны и продукты, которые помогают людям. Проекты, опыт, обучение и немного творчества.',
  robots: { index: false, follow: false },
  openGraph: {
    title: 'Saltanat Tlegen — AI developer',
    description: 'От идеи и AI-пайплайна до понятного интерфейса.',
    locale: 'ru_RU', type: 'website',
  },
};
export const viewport: Viewport = { themeColor: '#8E3E73', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><head><link rel="stylesheet" href={sitePath('/fonts/fonts.css')} /><link rel="preload" href={sitePath('/fonts/reference/mr.woff')} as="font" type="font/woff" crossOrigin="anonymous"/><link rel="icon" href={sitePath('/favicon.svg')} type="image/svg+xml" /></head><body>{children}</body></html>;
}
