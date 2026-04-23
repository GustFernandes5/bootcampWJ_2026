import {useLoaderData} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';

export async function loader({context}) {
  const {storefront} = context;
  const {collection} = await storefront.query(FEATURED_COLLECTION_QUERY, {
    variables: {handle: 'destaques'},
  });
  return {collection};
}

export default function Homepage() {
  const {collection} = useLoaderData();
  return (
    <div className="home">
      <section className="hero-banner">
        <div className="hero-content">
          <h1>Bem-vindo a Bootcamp Store</h1>
          <p>Os melhores produtos para desenvolvedores</p>
          <a href="/collections/destaques" className="hero-button">
            Ver Produtos
          </a>
        </div>
      </section>

      {collection && (
        <section className="featured-products">
          <h2>Produtos em Destaque</h2>
          <div className="products-grid">
            {collection.products.nodes.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ProductCard({product}) {
  const firstVariant = product.variants.nodes[0];
  return (
    <a href={`/products/${product.handle}`} className="product-card">
      {product.featuredImage && (
        <Image
          data={product.featuredImage}
          aspectRatio="1/1"
          sizes="(min-width: 45em) 20vw, 50vw"
        />
      )}
      <div className="product-card__info">
        <h3>{product.title}</h3>
        <Money data={firstVariant.price} />
        {product.techStack && (
          <span className="product-card__tech">
            {product.techStack.value}
          </span>
        )}
        {product.highlightBadge && (
          <span className="product-card__badge">
            {product.highlightBadge.value}
          </span>
        )}
      </div>
    </a>
  );
}

const FEATURED_COLLECTION_QUERY = `#graphql
  query FeaturedCollection($handle: String!) {
    collection(handle: $handle) {
      id
      title
      products(first: 10) {
        nodes {
          id
          title
          handle
          featuredImage {
            url
            altText
            width
            height
          }
          variants(first: 1) {
            nodes {
              price {
                amount
                currencyCode
              }
            }
          }
          techStack: metafield(namespace: "custom", key: "tech_stack") {
            value
          }
          highlightBadge: metafield(namespace: "custom", key: "highlight_badge") {
            value
          }
        }
      }
    }
  }
`;