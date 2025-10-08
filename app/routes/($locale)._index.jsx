import {useLoaderData} from 'react-router';
import {Link} from '~/components/Link';
import {Image} from '@shopify/hydrogen';
import {Suspense} from 'react';
import {Await} from 'react-router';

export async function loader({context}) {
    return {
      collections: context.storefront.query(COLLECTIONS_QUERY),
    };
  }  

export default function Index() {
const {collections} = useLoaderData();

return (
    <section className="w-full gap-4">
    <h2 className="whitespace-pre-wrap max-w-prose font-bold text-lead">
        Collections
    </h2>
    
    <Suspense fallback={
        <div className="collections-grid">
        {[1, 2, 3].map(i => (
            <div key={i} className="collection-item animate-pulse">
            <div className="bg-gray-200 h-32 rounded"></div>
            <div className="bg-gray-200 h-4 mt-2 rounded"></div>
            </div>
        ))}
        </div>
    }>
        <Await resolve={collections}>
        {(resolvedCollections) => (
            <div className="collections-grid">
            {resolvedCollections.collections.nodes.map((collection) => (
                <Link to={`/collections/${collection.handle}`} key={collection.id} className="collection-item">
                    {collection?.image && (
                    <Image
                        alt={`Image of ${collection.title}`}
                        data={collection.image}
                        key={collection.id}
                        sizes="(max-width: 32em) 100vw, 33vw"
                        crop="center"
                    />
                    )}
                    <h2 className="whitespace-pre-wrap max-w-prose font-medium text-copy">
                    {collection.title}
                    </h2>
                </Link>
            ))}
            </div>
        )}
        </Await>
    </Suspense>
    </section>
);
}

const COLLECTIONS_QUERY = `#graphql
  query FeaturedCollections($country: CountryCode, $language: LanguageCode) 
  @inContext(country: $country, language: $language) {
    collections(first: 3) {
      nodes {
        id
        title
        handle
        image {
          altText
          width
          height
          url
        }
      }
    }
  }
`;