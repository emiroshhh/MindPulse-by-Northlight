import type { MetadataRoute } from 'next';
import { mindPulseTools } from '@/lib/mindpulse/tools';
import {
  absoluteSiteUrl,
  INDEXABLE_MARKETING_PATHS,
  languageAlternates,
  localizedMarketingPath,
  SUPPORTED_MARKETING_LOCALES,
} from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const marketingPages = INDEXABLE_MARKETING_PATHS.flatMap((pathname) =>
    SUPPORTED_MARKETING_LOCALES.map((locale) => ({
      url: absoluteSiteUrl(localizedMarketingPath(locale, pathname)),
      alternates: { languages: languageAlternates(pathname) },
    })),
  );
  return [
    ...marketingPages,
    ...mindPulseTools.map(({ route }) => ({ url: absoluteSiteUrl(route) })),
    { url: absoluteSiteUrl('/recovery') },
  ];
}
