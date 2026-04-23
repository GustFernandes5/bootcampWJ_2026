import {useLoaderData} from 'react-router';

const AEM_URL = 'http://172.31.123.25:4502/content/cq:graphql/bootcamp-gustavo/endpoint.json';
const COMMERCE_URL = 'http://magento2.docker/rest/V1/bootcamp/products';

const SHOPIFY_PRODUCTS_QUERY = `#graphql
  query DashboardProducts {
    products(first: 10) {
      nodes { title handle priceRange { minVariantPrice { amount currencyCode } } }
    }
  }
`;

async function fetchCommerce() {
  try {
    const res = await fetch(COMMERCE_URL);
    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch { throw new Error('Resposta nao e JSON'); }
    if (!Array.isArray(data)) throw new Error('Formato inesperado');
    return {
      status: 'ok',
      count: data.length,
      products: data.map((p) => ({name: p.name, sku: p.sku, price: `R$ ${Number(p.price).toFixed(2)}`})),
    };
  } catch (e) {
    return {status: 'error', count: 0, products: [], error: e.message};
  }
}

async function fetchAem() {
  try {
    const res = await fetch(AEM_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${btoa('admin:admin')}`,
      },
      body: JSON.stringify({query: '{ produtoDestaqueList { items { titulo preco categoria } } }'}),
    });
    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch { throw new Error('Resposta nao e JSON'); }
    const items = data?.data?.produtoDestaqueList?.items || [];
    return {
      status: 'ok',
      count: items.length,
      products: items.map((p) => ({name: p.titulo, sku: p.categoria, price: `R$ ${Number(p.preco).toFixed(2)}`})),
    };
  } catch (e) {
    return {status: 'error', count: 0, products: [], error: e.message};
  }
}

async function fetchShopify(context) {
  try {
    const {storefront} = context;
    const data = await storefront.query(SHOPIFY_PRODUCTS_QUERY);
    const nodes = data?.products?.nodes || [];
    return {
      status: 'ok',
      count: nodes.length,
      products: nodes.map((p) => ({name: p.title, sku: p.handle, price: `R$ ${Number(p.priceRange?.minVariantPrice?.amount || 0).toFixed(2)}`})),
    };
  } catch (e) {
    return {status: 'error', count: 0, products: [], error: e.message};
  }
}

export async function loader({context}) {
  const [commerce, aem, shopify] = await Promise.all([
    fetchCommerce(),
    fetchAem(),
    fetchShopify(context),
  ]);
  return {commerce, aem, shopify};
}

const META = {
  commerce: {label: 'Adobe Commerce', api: 'REST API',       endpoint: COMMERCE_URL, accent: '#f97316'},
  aem:      {label: 'AEM',            api: 'GraphQL',        endpoint: AEM_URL,      accent: '#ef4444'},
  shopify:  {label: 'Shopify',        api: 'Storefront API', endpoint: 'GraphQL',    accent: '#22c55e'},
};

function Badge({ok, count}) {
  return (
    <span style={{
      padding: '3px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 600,
      background: ok ? '#dcfce7' : '#fee2e2', color: ok ? '#15803d' : '#b91c1c',
    }}>
      {ok ? `${count} produtos` : 'Offline'}
    </span>
  );
}

function Card({id, data}) {
  const m = META[id];
  return (
    <div style={{
      flex: 1, minWidth: '240px', border: `2px solid ${m.accent}`, borderRadius: '8px',
      padding: '20px 24px', background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
    }}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
        <div>
          <p style={{margin: 0, fontSize: '11px', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em'}}>{m.api}</p>
          <h2 style={{margin: '4px 0 0', fontSize: '18px', fontWeight: 700, color: '#111827'}}>{m.label}</h2>
        </div>
        <Badge ok={data.status === 'ok'} count={data.count} />
      </div>
      <p style={{margin: '12px 0 0', fontSize: '12px', fontFamily: 'monospace', background: '#f9fafb', padding: '6px 10px', borderRadius: '4px', color: '#6b7280', wordBreak: 'break-all'}}>
        {m.endpoint}
      </p>
      {data.status === 'error' && data.error && (
        <p style={{margin: '8px 0 0', fontSize: '12px', color: '#b91c1c'}}>{data.error}</p>
      )}
    </div>
  );
}

function Table({id, products}) {
  const m = META[id];
  if (!products.length) return <p style={{color: '#9ca3af', fontSize: '14px', padding: '16px'}}>Sem produtos.</p>;
  return (
    <table style={{width: '100%', borderCollapse: 'collapse', fontSize: '14px'}}>
      <thead>
        <tr style={{borderBottom: `2px solid ${m.accent}`}}>
          {['Nome', 'SKU / Handle', 'Preco'].map((h, i) => (
            <th key={h} style={{padding: '8px 12px', textAlign: i === 2 ? 'right' : 'left', fontWeight: 700, fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#374151'}}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {products.map((p, i) => (
          <tr key={i} style={{borderBottom: '1px solid #f3f4f6', background: i % 2 ? '#fafafa' : '#fff'}}>
            <td style={{padding: '10px 12px', color: '#111827'}}>{p.name}</td>
            <td style={{padding: '10px 12px', color: '#6b7280', fontFamily: 'monospace'}}>{p.sku}</td>
            <td style={{padding: '10px 12px', textAlign: 'right'}}>{p.price}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function Dashboard() {
  const {commerce, aem, shopify} = useLoaderData();
  const platforms = [
    {id: 'commerce', data: commerce},
    {id: 'aem', data: aem},
    {id: 'shopify', data: shopify},
  ];
  const total = commerce.count + aem.count + shopify.count;
  const allOk = platforms.every((p) => p.data.status === 'ok');

  return (
    <div style={{maxWidth: '1100px', margin: '0 auto', padding: '40px 24px', fontFamily: 'system-ui, sans-serif'}}>
      <div style={{marginBottom: '32px'}}>
        <h1 style={{margin: 0, fontSize: '28px', fontWeight: 800, color: '#111827'}}>Dashboard de Integracao</h1>
        <p style={{margin: '6px 0 0', color: '#6b7280', fontSize: '15px'}}>
          Bootcamp 2026 &middot; {total} produtos indexados &middot;{' '}
          <span style={{fontWeight: 600, color: allOk ? '#16a34a' : '#dc2626'}}>
            {allOk ? 'Todos os sistemas operacionais' : 'Atencao: uma ou mais plataformas offline'}
          </span>
        </p>
      </div>

      <div style={{display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '40px'}}>
        {platforms.map(({id, data}) => <Card key={id} id={id} data={data} />)}
      </div>

      {platforms.map(({id, data}) => (
        <div key={id} style={{marginBottom: '36px'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px'}}>
            <span style={{width: '12px', height: '12px', borderRadius: '2px', background: META[id].accent, display: 'inline-block'}} />
            <h3 style={{margin: 0, fontSize: '16px', fontWeight: 700, color: '#111827'}}>{META[id].label}</h3>
            <span style={{fontSize: '12px', color: '#9ca3af'}}>&middot; {META[id].api}</span>
          </div>
          <div style={{border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden'}}>
            <Table id={id} products={data.products} />
          </div>
        </div>
      ))}
    </div>
  );
}