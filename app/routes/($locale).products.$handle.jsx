import {useLoaderData} from 'react-router';
import {Image, Money, CartForm} from '@shopify/hydrogen';
import ProductOptions from '~/components/ProductOptions';

export async function loader({params, context, request}) {
    const {handle} = params;
    const searchParams = new URL(request.url).searchParams;
    const selectedOptions = [];

    // Set selected options from the query string
    searchParams.forEach((value, name) => {
        selectedOptions.push({name, value});
    });

    const {product} = await context.storefront.query(PRODUCT_QUERY, {
        variables: {
        handle,
        selectedOptions,
        },
    });

    if (!product?.id) {
        throw new Response(null, {status: 404});
    }

    const selectedVariant = product.selectedVariant ?? product?.variants?.nodes[0];

    return {
        product,
        selectedVariant,
        currentUrl: request.url, // Pass the current URL for server-side redirect
    };
}
  

export default function ProductHandle() {
    const {product, selectedVariant, currentUrl} = useLoaderData();
    return (
      <section className="w-full gap-4 md:gap-8 grid px-6 md:px-8 lg:px-12">
        <div className="grid items-start gap-6 lg:gap-20 md:grid-cols-2 lg:grid-cols-3">
          <div className="grid md:grid-flow-row  md:p-0 md:overflow-x-hidden md:grid-cols-2 md:w-full lg:col-span-2">
            <div className="md:col-span-2 snap-center card-image aspect-square md:w-full w-[80vw] shadow rounded">
              <h2>
                <Image
                  className={`w-full h-full aspect-square object-cover`}
                  data={product.selectedVariant?.image || product.featuredImage}
                />
              </h2>
            </div>
          </div>
          <div className="md:sticky md:mx-auto max-w-xl md:max-w-[24rem] grid gap-2 p-0 md:p-6 md:px-0 top-[6rem] lg:top-[8rem] xl:top-[10rem]">
            <div className="grid gap-2">
              <h1 className="text-4xl font-bold leading-10 whitespace-normal">
                {product.title}
              </h1>
              <span className="max-w-prose whitespace-pre-wrap inherit text-copy opacity-50 font-medium">
                {product.vendor}
              </span>
            </div>
            <ProductOptions
              options={product.options}
              selectedVariant={selectedVariant}
            />
            <Money
              withoutTrailingZeros
              data={selectedVariant.price}
              className="text-xl font-semibold mb-2"
            />
            
            <CartForm 
              route="/cart" 
              inputs={{
                lines: selectedVariant
                  ? [
                      {
                        merchandiseId: selectedVariant.id,
                        quantity: 1,
                      },
                    ]
                  : []
              }} 
              action={CartForm.ACTIONS.LinesAdd}
            >
              {(fetcher) => {
                console.log('CartForm fetcher state:', fetcher.state);
                
                return (
                  <>
                    <input type="hidden" name="redirectTo" value={currentUrl} />
                    <button
                      type="submit"
                      onClick={() => {
                        console.log('Add to cart button clicked');
                      }}
                      disabled={
                        !selectedVariant?.availableForSale ||
                        fetcher.state !== 'idle'
                      }
                      className="border border-black rounded-sm w-full px-4 py-2 text-white bg-black uppercase hover:bg-white hover:text-black transition-colors duration-150"
                    >
                      {selectedVariant?.availableForSale
                        ? `Add to cart (${fetcher.state})`
                        : 'Sold out'}
                    </button>
                  </>
                );
              }}
            </CartForm>
            
            <div
              className="prose border-t border-gray-200 pt-6 text-black text-md"
              dangerouslySetInnerHTML={{ __html: product.descriptionHtml }}
            ></div>
          </div>
        </div>
      </section>
    );
  }
  
  const PRODUCT_QUERY = `#graphql
    query product($handle: String!, $selectedOptions: [SelectedOptionInput!]!, $country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {
      product(handle: $handle) {
        id
        title
        handle
        vendor
        description
        descriptionHtml
        featuredImage {
          id
          url
          altText
          width
          height
        }
        options {
          name
          optionValues {
            name
          }
        }
        selectedVariant: variantBySelectedOptions(selectedOptions: $selectedOptions) {
          id
          availableForSale
          selectedOptions {
            name
            value
          }
          image {
            id
            url
            altText
            width
            height
          }
          price {
            amount
            currencyCode
          }
          compareAtPrice {
            amount
            currencyCode
          }
          sku
          title
          unitPrice {
            amount
            currencyCode
          }
          product {
            title
            handle
          }
        }
        variants(first: 1) {
          nodes {
            id
            title
            availableForSale
            price {
              currencyCode
              amount
            }
            compareAtPrice {
              currencyCode
              amount
            }
            selectedOptions {
              name
              value
            }
          }
        }
      }
    }
  `;
  