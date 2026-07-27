import { Product } from "../supabase/queries/products";

const domain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
const storefrontAccessToken = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN;

const endpoint = domain ? `https://${domain.replace(/^https?:\/\//, "").replace(/\/$/, "")}/api/2024-01/graphql.json` : "";

export const isShopifyConfigured = (): boolean => {
  return Boolean(domain && storefrontAccessToken && domain !== "your-store.myshopify.com");
};

async function shopifyFetch<T>({
  query,
  variables,
}: {
  query: string;
  variables?: Record<string, any>;
}): Promise<T> {
  if (!isShopifyConfigured()) {
    throw new Error("Shopify credentials not configured in .env.local");
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": storefrontAccessToken!,
    },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: 60 },
  });

  const body = await response.json();

  if (body.errors) {
    throw new Error(body.errors[0]?.message || "Shopify Storefront GraphQL Error");
  }

  return body.data;
}

const PRODUCTS_QUERY = `
  query getProducts($first: Int = 50) {
    products(first: $first) {
      edges {
        node {
          id
          title
          handle
          description
          productType
          collections(first: 1) {
            edges {
              node {
                handle
                title
              }
            }
          }
          priceRange {
            minVariantPrice {
              amount
              currencyCode
            }
          }
          compareAtPriceRange {
            minVariantPrice {
              amount
            }
          }
          images(first: 5) {
            edges {
              node {
                url
                altText
              }
            }
          }
          options {
            name
            values
          }
        }
      }
    }
  }
`;

const PRODUCT_BY_SLUG_QUERY = `
  query getProductByHandle($handle: String!) {
    productByHandle(handle: $handle) {
      id
      title
      handle
      description
      productType
      collections(first: 1) {
        edges {
          node {
            handle
            title
          }
        }
      }
      priceRange {
        minVariantPrice {
          amount
        }
      }
      compareAtPriceRange {
        minVariantPrice {
          amount
        }
      }
      images(first: 5) {
        edges {
          node {
            url
            altText
          }
        }
      }
      options {
        name
        values
      }
    }
  }
`;

function mapShopifyNodeToProduct(node: any): Product {
  const price = parseFloat(node.priceRange?.minVariantPrice?.amount || "0");
  const compareAtPrice = parseFloat(node.compareAtPriceRange?.minVariantPrice?.amount || "0");
  const originalPrice = compareAtPrice > price ? compareAtPrice : Math.round(price * 1.25 * 100) / 100;

  const images = node.images?.edges?.map((e: any) => e.node.url) || ["/assets/images/placeholder.jpg"];

  const category = node.collections?.edges?.[0]?.node?.handle || node.productType?.toLowerCase().replace(/\s+/g, "-") || "dresses";

  const sizeOption = node.options?.find((o: any) => o.name.toLowerCase() === "size");
  const sizes = sizeOption?.values || ["XS", "S", "M", "L", "XL"];

  return {
    id: node.id.split("/").pop() || node.handle,
    name: node.title,
    slug: node.handle,
    price,
    originalPrice,
    category,
    images,
    description: node.description || `${node.title} - Exclusively available at WE4U.`,
    details: [
      `Official Shopify Catalog Item`,
      `Product Type: ${node.productType || "Apparel"}`,
      `Available Sizes: ${sizes.join(", ")}`,
      `Standard Fit`,
      `Hand Wash Cold`,
    ],
    sizes,
  };
}

export async function fetchShopifyProducts(): Promise<Product[]> {
  const data = await shopifyFetch<{
    products: {
      edges: Array<{ node: any }>;
    };
  }>({ query: PRODUCTS_QUERY });

  return data.products.edges.map((edge) => mapShopifyNodeToProduct(edge.node));
}

export async function fetchShopifyProductBySlug(slug: string): Promise<Product | null> {
  const data = await shopifyFetch<{
    productByHandle: any;
  }>({
    query: PRODUCT_BY_SLUG_QUERY,
    variables: { handle: slug },
  });

  if (!data.productByHandle) return null;
  return mapShopifyNodeToProduct(data.productByHandle);
}
