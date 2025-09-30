import {getSitemap} from '@shopify/hydrogen';
import {SUPPORTED_LOCALES} from '../lib/i18n';

export async function loader({
  request,
  context: {storefront},
  params,
}) {
  const {sitemap} = await getSitemap({
    storefront,
    request,
    params,
    locales: SUPPORTED_LOCALES.map(
      (locale) => `${locale.language}-${locale.country}`,
    ),
    getLink: ({type, baseUrl, handle, locale}) => {
      if (!locale) return `${baseUrl}/${type}/${handle}`;
      return `${baseUrl}/${locale}/${type}/${handle}`;
    },
  });

  return sitemap;
}