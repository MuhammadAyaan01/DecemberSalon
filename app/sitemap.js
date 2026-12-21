import { localePaths, siteOrigin } from './search';

export const dynamic = 'force-static';

export default function sitemap() {
  if (!siteOrigin) return [];

  const languages = Object.fromEntries(
    Object.entries(localePaths).map(([locale, path]) => [locale, new URL(path, siteOrigin).href]),
  );
  return [languages.en, languages.ar].map(url => ({ url, alternates: { languages } }));
}
