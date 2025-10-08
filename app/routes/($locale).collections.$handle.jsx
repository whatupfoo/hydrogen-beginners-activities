import {useLoaderData} from 'react-router';
import ProductGrid from '../components/ProductGrid';
import {getPaginationVariables} from '@shopify/hydrogen';
import {CACHE_SHORT} from '~/lib/cache';

export function headers() {
  return {
    'cache-control': CACHE_SHORT,
  };
}


export async function loader({params, context, request}) {
    const paginationVariables = getPaginationVariables(request, {
      pageBy: 4,
    });
    const {handle} = params;
    const {collection} = await context.storefront.query(COLLECTION_QUERY, {
      variables: {
        ...paginationVariables,
        handle,
      },
    });
  
    // Handle 404s
    if (!collection) {
      throw new Response(null, {status: 404});
    }

  return { collection, paginationVariables };
}

export default function Collection() {
    const {collection} = useLoaderData();
    return (
      <>
        <header className="grid w-full gap-8 py-8 justify-items-start">
          <h1 className="text-4xl whitespace-pre-wrap font-bold inline-block">
            {collection.title}
          </h1>
  
          {collection.description && (
            <div className="flex items-baseline justify-between w-full">
              <div>
                <p className="max-w-md whitespace-pre-wrap inherit text-copy inline-block">
                  {collection.description}
                </p>
              </div>
            </div>
          )}
        </header>
        <ProductGrid
          collection={collection}
          url={`/collections/${collection.handle}`}
        />
      </>
    );
  }
  
  const COLLECTION_QUERY = `#graphql
    query CollectionDetails(
      $handle: String!
      $first: Int
      $last: Int
      $startCursor: String
      $endCursor: String
      $country: CountryCode
      $language: LanguageCode
    ) @inContext(country: $country, language: $language) 
    {
      collection(handle: $handle) {
        id
        title
        description
        handle
        products(
          first: $first,
          last: $last,
          before: $startCursor,
          after: $endCursor,
        ) {
          nodes {
            id
            title
            publishedAt
            handle
            variants(first: 1) {
              nodes {
                id
                image {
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
              }
            }
          }
          pageInfo {
            hasPreviousPage
            hasNextPage
            startCursor
            endCursor
          }
        }
      }
    }
    `;
