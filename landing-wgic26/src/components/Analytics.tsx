'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';

export function Analytics() {
  const pathname = usePathname();
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return null;

  return (
    <>
      <Script src="https://www.googletagmanager.com/gtag/js?id=G-38ME4KFC4N" strategy="afterInteractive" />
      <Script
        id="google-analytics"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-38ME4KFC4N', {
              page_path: window.location.pathname,
            });
          `,
        }}
      />
    </>
  );
}
