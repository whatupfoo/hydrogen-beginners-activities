import {useMatches} from 'react-router';

export const DEFAULT_LOCALE = {
  language: 'EN',
  country: 'US',
  pathPrefix: '/',
};

export const SUPPORTED_LOCALES = [
  DEFAULT_LOCALE,
  // add markets here
  {language: 'MS', country: 'MY', pathPrefix: '/MS-MY'},
];

const RE_LOCALE_PREFIX = /^[A-Z]{2}-[A-Z]{2}$/i;

function getFirstPathPart(url) {
  return (
    url.pathname
      // take the first part of the pathname (split by /)
      .split('/')
      .at(1)
      // replace the .data suffix, if present
      ?.replace(/\.data$/, '')
      // normalize to uppercase
      ?.toUpperCase() ?? null
  );
}

export function getLocaleFromRequest(request) {
  const firstPathPart = getFirstPathPart(new URL(request.url));

  let pathPrefix = '';

  // If the first path part is not a valid locale, return the default locale
  if (firstPathPart == null || !RE_LOCALE_PREFIX.test(firstPathPart)) {
    return DEFAULT_LOCALE;
  }

  pathPrefix = '/' + firstPathPart;
  const [language, country] = firstPathPart.split('-');
  return {language, country, pathPrefix};
}

export function useSelectedLocale() {
  const [root] = useMatches();
  const {selectedLocale} = root.data;

  return selectedLocale ?? null;
}

export function localeMatchesPrefix(localeSegment) {
  const prefix = '/' + (localeSegment ?? '');
  return SUPPORTED_LOCALES.some((supportedLocale) => {
    return supportedLocale.pathPrefix.toUpperCase() === prefix.toUpperCase();
  });
}