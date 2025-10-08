import {localeMatchesPrefix} from '~/lib/i18n';

export async function loader({params}) {
  if (!localeMatchesPrefix(params.locale ?? null)) {
    throw new Response('Invalid locale', {status: 404});
  }

  return null;
}