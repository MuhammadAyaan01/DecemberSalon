import { locations } from './business';

export const siteOrigin = process.env.DECEMBER_SITE_URL
  ? new URL(process.env.DECEMBER_SITE_URL).origin
  : null;

export const localePaths = { en: '/', ar: '/ar', 'x-default': '/' };

const searchCopy = {
  en: {
    title: 'December Salon & Spa in Riyadh | Al Malqa & Al Nada',
    description: 'Book hair, makeup and nails at December in Al Malqa or Al Nada, Riyadh. Visit Al Nada for Moroccan hammam, head spa and massage. Check availability on Fresha.',
  },
  ar: {
    title: 'صالون وسبا ديسمبر في الرياض | الملقا والندى',
    description: 'احجزي خدمات الشعر والمكياج والأظافر في صالون ديسمبر بالملقا والندى. في فرع الندى حمّام مغربي وسبا للرأس ومساج. تصفّحي المواعيد والأسعار في فريشا.',
  },
};

export function pageMetadata(locale) {
  const copy = searchCopy[locale];
  if (!siteOrigin) return { ...copy, robots: { index: false } };

  const url = localePaths[locale];
  return {
    ...copy,
    metadataBase: new URL(siteOrigin),
    alternates: { canonical: url, languages: localePaths },
    openGraph: {
      ...copy,
      type: 'website',
      locale: locale === 'ar' ? 'ar_SA' : 'en_SA',
      alternateLocale: locale === 'ar' ? 'en_SA' : 'ar_SA',
      url,
      images: ['/december-silk.jpg'],
    },
  };
}

export function BranchStructuredData({ locale }) {
  if (!siteOrigin) return null;

  const city = locale === 'ar' ? 'الرياض' : 'Riyadh';
  const pageUrl = new URL(localePaths[locale], siteOrigin);
  const branches = Object.entries(locations).map(([branch, location]) => ({
    '@type': location.types,
    '@id': new URL('/#al-' + branch, siteOrigin).href,
    name: location.name[locale],
    url: new URL('#al-' + branch, pageUrl).href,
    hasMap: location.map,
    address: {
      '@type': 'PostalAddress',
      streetAddress: location.street[locale],
      addressLocality: city,
      postalCode: location.postalCode,
      addressCountry: 'SA',
    },
  }));
  const data = { '@context': 'https://schema.org', '@graph': branches };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}/>;
}
