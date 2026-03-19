import type { Metadata } from 'next';
import NextTopLoader from 'nextjs-toploader';
import Providers from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'YTClone',
  description: 'A YouTube clone built with Next.js',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Prevents dark-mode flash on load */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('ui-store');var theme=t&&JSON.parse(t)?.state?.theme;if(theme==='dark'||(!theme&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})()`,
          }}
        />
      </head>
      <body>
        <NextTopLoader color="#ef4444" crawl={true} showSpinner={false} height={3} />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
