import {useMemo} from 'react';

/**
 * @param {string} handle
 * @param {SelectedOption[]} [selectedOptions]
 */
export function useVariantUrl(handle, selectedOptions) {
  return useMemo(() => {
    return getVariantUrl({
      handle,
      searchParams: new URLSearchParams(),
      selectedOptions,
    });
  }, [handle, selectedOptions]);
}

/**
 * @param {{
 *   handle: string;
 *   searchParams: URLSearchParams;
 *   selectedOptions?: SelectedOption[];
 * }}
 */
export function getVariantUrl({
  handle,
  searchParams,
  selectedOptions,
}) {
  const path = `/products/${handle}`;

  selectedOptions?.forEach((option) => {
    searchParams.set(option.name, option.value);
  });

  return `${path}?${searchParams.toString()}`;
}