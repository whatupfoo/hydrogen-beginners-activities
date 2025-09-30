import {useLoaderData, Link} from 'react-router';
import {Image} from '@shopify/hydrogen';

export async function loader({context}) {
  return await context.storefront.query(COLLECTIONS_QUERY);
}

export default function Index() {
  const {collections} = useLoaderData();
  return (
    <section className="w-full gap-4">
      <h2 className="whitespace-pre-wrap max-w-prose font-bold text-lead">
        Collections
      </h2>
      <div className="flex flex-col sm:flex-row gap-6 md:gap-8 lg:gap-12" style={{gap: '2rem'}}>
        {collections.nodes.map((collection) => {
          return (
            <div key={collection.id} className="w-full sm:w-1/3 grid gap-4">
              <Link to={`/collections/${collection.handle}`} className="block">
                {collection?.image && (
                  <Image
                    alt={`Image of ${collection.title}`}
                    data={collection.image}
                    sizes="(max-width: 32em) 100vw, 33vw"
                    crop="center"
                    className="w-full"
                  />
                )}
              </Link>
              <h2 className="whitespace-pre-wrap max-w-prose font-medium text-copy">
                <Link to={`/collections/${collection.handle}`} className="hover:underline">
                  {collection.title}
                </Link>
              </h2>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const COLLECTIONS_QUERY = `#graphql
  query FeaturedCollections {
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