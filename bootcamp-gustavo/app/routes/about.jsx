import {useLoaderData} from 'react-router';

const AEM_GRAPHQL_URL = 'http://172.31.123.25:4502/content/cq:graphql/bootcamp-gustavo/endpoint.json';
const AEM_AUTH = btoa('admin:admin');

export async function loader() {
  try {
    const response = await fetch(AEM_GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${AEM_AUTH}`,
      },
      body: JSON.stringify({
        query: `
          {
            produtoDestaqueList(
              filter: { destaque: { _expressions: [{ value: true }] } }
            ) {
              items {
                titulo
                descricao { html }
                preco
                categoria
                stackTecnologico
              }
            }
          }
        `,
      }),
    });

    const data = await response.json();
    console.log('AEM response:', JSON.stringify(data));
    return {
      products: data.data?.produtoDestaqueList?.items || [],
      source: 'aem-live',
    };
  } catch (error) {
    console.error('Erro ao buscar AEM:', error);
    return { products: [], source: 'error' };
  }
}

export default function About() {
  const { products, source } = useLoaderData();

  return (
    <div className="about-page">
      <section className="about-hero">
        <h1>Sobre o Bootcamp 2026</h1>
        <p>Treinamento tecnico intensivo de 20 dias cobrindo Adobe Commerce,
           Adobe Experience Manager e Shopify.</p>
        <span className="about-source">
          Conteudo gerenciado via AEM ({source})
        </span>
      </section>

      {products.length > 0 && (
        <section className="about-products">
          <h2>Produtos em Destaque (via AEM Content Fragments)</h2>
          <div className="about-products__grid">
            {products.map((product, index) => (
              <div key={index} className="about-products__card">
                <h3>{product.titulo}</h3>
                <div dangerouslySetInnerHTML={{ __html: product.descricao?.html }} />
                <div className="about-products__footer">
                  <span>R$ {product.preco?.toFixed(2)}</span>
                  <span>{product.categoria}</span>
                  {product.stackTecnologico && (
                    <span className="about-products__tech">
                      {product.stackTecnologico}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}