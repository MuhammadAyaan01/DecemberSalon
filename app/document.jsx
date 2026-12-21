import './globals.css';
import 'lenis/dist/lenis.css';
import './editorial.css';

export default function Document({ children, locale }) {
  const direction = locale === 'ar' ? 'rtl' : 'ltr';
  return (
    <html lang={locale} dir={direction}>
      <head>
        <link rel="preload" as="image" href="/december-silk-poster.webp" fetchPriority="high"/>
        <link rel="preconnect" href="https://fonts.googleapis.com"/>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Manrope:wght@400;500;600&family=Noto+Naskh+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet"/>
      </head>
      <body dir={direction}>{children}</body>
    </html>
  );
}
