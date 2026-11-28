/**
 * Nroma — SEO Utilities
 *
 * Generates metadata, canonical URLs, hreflang links,
 * and Open Graph / Twitter Card tags per locale with consistent trailing slashes.
 */

const SITE_URL = import.meta.env?.PUBLIC_SITE_URL || 'https://nroma.co';
export const DEFAULT_OG_IMAGE = '/images/hero/photo-1634017839464-5c339ebe3cb4.webp';

/**
 * @typedef {Object} SeoProps
 * @property {string} title
 * @property {string} description
 * @property {'ar' | 'en'} locale
 * @property {string} pathname - Current page pathname (e.g. '/ar/about/')
 * @property {string} [ogImage] - Open Graph image path
 * @property {'website' | 'article'} [ogType='website']
 * @property {boolean} [noindex=false]
 */

/**
 * Build the canonical URL for a given pathname with trailing slash.
 * @param {string} pathname
 * @returns {string}
 */
export function getCanonicalUrl(pathname) {
  const cleanPath = pathname.replace(/^\/+/, '').replace(/\/+$/, '');
  const fullPath = cleanPath ? `/${cleanPath}/` : '/';
  return `${SITE_URL}${fullPath}`;
}

/**
 * Build hreflang link objects for ar, en, and x-default with consistent trailing slashes.
 * @param {string} pathname - Current pathname (e.g. '/ar/about/')
 * @returns {Array<{ rel: string, hreflang: string, href: string }>}
 */
export function getHreflangLinks(pathname) {
  // Strip locale prefix to get the route part
  const routePart = pathname.replace(/^\/(ar|en)\/?/, '').replace(/^\/+/, '').replace(/\/+$/, '');
  const arPath = routePart ? `/ar/${routePart}/` : '/ar/';
  const enPath = routePart ? `/en/${routePart}/` : '/en/';

  return [
    { rel: 'alternate', hreflang: 'ar', href: `${SITE_URL}${arPath}` },
    { rel: 'alternate', hreflang: 'en', href: `${SITE_URL}${enPath}` },
    { rel: 'alternate', hreflang: 'x-default', href: `${SITE_URL}${arPath}` },
  ];
}

/**
 * Build Open Graph metadata object.
 * @param {SeoProps} props
 * @returns {Record<string, string>}
 */
export function getOpenGraphMeta(props) {
  const { title, description, locale, pathname, ogImage, ogType = 'website' } = props;
  const canonical = getCanonicalUrl(pathname);
  const ogLocale = locale === 'ar' ? 'ar_SA' : 'en_US';
  const altLocale = locale === 'ar' ? 'en_US' : 'ar_SA';
  const resolvedImage = ogImage || DEFAULT_OG_IMAGE;

  return {
    'og:title': title,
    'og:description': description,
    'og:type': ogType,
    'og:url': canonical,
    'og:locale': ogLocale,
    'og:locale:alternate': altLocale,
    'og:site_name': 'Nroma',
    ...(resolvedImage ? { 'og:image': resolvedImage.startsWith('http') ? resolvedImage : `${SITE_URL}${resolvedImage}` } : {}),
  };
}

/**
 * Build Twitter Card metadata object.
 * @param {SeoProps} props
 * @returns {Record<string, string>}
 */
export function getTwitterMeta(props) {
  const { title, description, ogImage } = props;
  const resolvedImage = ogImage || DEFAULT_OG_IMAGE;
  return {
    'twitter:card': resolvedImage ? 'summary_large_image' : 'summary',
    'twitter:title': title,
    'twitter:description': description,
    ...(resolvedImage ? { 'twitter:image': resolvedImage.startsWith('http') ? resolvedImage : `${SITE_URL}${resolvedImage}` } : {}),
  };
}

/**
 * Build valid JSON-LD structured data for Organization, WebSite, and BreadcrumbList.
 * @param {SeoProps} props
 * @returns {Array<Record<string, any>>}
 */
export function getStructuredData(props) {
  const { title, description, locale, pathname } = props;
  const canonical = getCanonicalUrl(pathname);
  const isAr = locale === 'ar';

  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: isAr ? 'وكالة ناروما للتسويق' : 'Nroma Marketing Agency',
      alternateName: isAr ? 'نروما' : 'Nroma',
      url: SITE_URL,
      logo: `${SITE_URL}/images/logo/logo-ar-dark.webp`,
      email: 'marketing@nroma.co',
      address: {
        '@type': 'PostalAddress',
        addressLocality: isAr ? 'الرياض' : 'Riyadh',
        addressCountry: 'SA',
      },
      sameAs: [
        'https://www.instagram.com/nroma.marketing',
        'https://www.tiktok.com/@nromamarketing',
        'https://www.linkedin.com/company/nroma-marketing-agency-%D9%88%D9%83%D8%A7%D9%84%D8%A9-%D9%86%D8%A7%D8%B1%D9%88%D9%85%D8%A7-%D9%84%D9%84%D8%AA%D8%B3%D9%88%D9%8A%D9%82/',
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: isAr ? 'وكالة ناروما' : 'Nroma Agency',
      publisher: {
        '@id': `${SITE_URL}/#organization`,
      },
      inLanguage: ['ar', 'en'],
    },
  ];

  const cleanPath = pathname.replace(/^\/(ar|en)\/?/, '').replace(/^\/+/, '').replace(/\/+$/, '');
  if (cleanPath) {
    const homeName = isAr ? 'الرئيسية' : 'Home';
    const homeUrl = `${SITE_URL}/${locale}/`;

    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: homeName,
          item: homeUrl,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: title.split('—')[0].split('|')[0].trim(),
          item: canonical,
        },
      ],
    });
  }

  return schemas;
}
