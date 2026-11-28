import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getLocaleFromUrl,
  getDirection,
  localePath,
  getAlternatePath,
  t,
} from '../src/lib/i18n/index.js';
import {
  getCanonicalUrl,
  getHreflangLinks,
  getOpenGraphMeta,
  getTwitterMeta,
  getStructuredData,
} from '../src/lib/seo/index.js';

test('i18n: locale detection and direction mapping', () => {
  assert.equal(getLocaleFromUrl('/ar/about/'), 'ar');
  assert.equal(getLocaleFromUrl('/en/work/'), 'en');
  assert.equal(getLocaleFromUrl('/unknown/'), 'ar');
  assert.equal(getDirection('ar'), 'rtl');
  assert.equal(getDirection('en'), 'ltr');
});

test('i18n: localePath and getAlternatePath preserve trailing slashes and routes', () => {
  assert.equal(localePath('ar'), '/ar/');
  assert.equal(localePath('en', 'about'), '/en/about/');
  assert.deepEqual(getAlternatePath('/ar/work/'), { locale: 'en', path: '/en/work/' });
  assert.deepEqual(getAlternatePath('/en/contact/'), { locale: 'ar', path: '/ar/contact/' });
  assert.ok(t('ar', 'nav.home').length > 0);
  assert.ok(t('en', 'nav.home').length > 0);
});

test('SEO: canonical URLs and hreflang pairs use production domain and trailing slashes', () => {
  assert.equal(getCanonicalUrl('/ar/about'), 'https://nroma.co/ar/about/');
  const links = getHreflangLinks('/en/work/');
  assert.equal(links.length, 3);
  assert.deepEqual(
    links.map((l) => l.hreflang),
    ['ar', 'en', 'x-default']
  );
  assert.equal(links[0].href, 'https://nroma.co/ar/work/');
  assert.equal(links[1].href, 'https://nroma.co/en/work/');
  assert.equal(links[2].href, 'https://nroma.co/ar/work/');
});

test('SEO: OpenGraph, Twitter, and JSON-LD structured data generation', () => {
  const og = getOpenGraphMeta({
    title: 'About Nroma',
    description: 'Agency profile',
    locale: 'en',
    pathname: '/en/about/',
  });
  assert.equal(og['og:url'], 'https://nroma.co/en/about/');
  assert.equal(og['og:locale'], 'en_US');

  const tw = getTwitterMeta({
    title: 'About Nroma',
    description: 'Agency profile',
    locale: 'en',
    pathname: '/en/about/',
  });
  assert.equal(tw['twitter:card'], 'summary_large_image');

  const schemas = getStructuredData({
    title: 'About Nroma — Nroma',
    description: 'Agency profile',
    locale: 'en',
    pathname: '/en/about/',
  });
  assert.equal(schemas.length, 3);
  assert.equal(schemas[2]['@type'], 'BreadcrumbList');
});
