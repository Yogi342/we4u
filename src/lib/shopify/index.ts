const domain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
const storefrontAccessToken = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN;

const endpoint = domain
  ? `https://${domain.replace(/^https?:\/\//, "").replace(/\/$/, "")}/api/2024-01/graphql.json`
  : "";

export interface ProductVariant {
  id: string;
  title: string;
  availableForSale: boolean;
  price: number;
}

export interface Product {
  id: string;
  shopifyId?: string;
  name: string;
  slug: string;
  price: number;
  originalPrice: number;
  category: string;
  collections?: string[];
  images: string[];
  description: string;
  details: string[];
  sizes?: string[];
  availableForSale?: boolean;
  tags?: string[];
  variants?: ProductVariant[];
}

export interface ShopifyCollection {
  id: string;
  handle: string;
  title: string;
  description: string;
  image?: string;
}

export interface ShopifyCartItem {
  lineId?: string;
  merchandiseId: string;
  product: Product;
  quantity: number;
  size: string;
}

export interface ShopifyCart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  subtotalAmount: number;
  lines: ShopifyCartItem[];
}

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
          tags
          availableForSale
          collections(first: 5) {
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
          images(first: 6) {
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
          variants(first: 10) {
            edges {
              node {
                id
                title
                availableForSale
                price {
                  amount
                }
              }
            }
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
      tags
      availableForSale
      collections(first: 5) {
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
      images(first: 6) {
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
      variants(first: 10) {
        edges {
          node {
            id
            title
            availableForSale
            price {
              amount
            }
          }
        }
      }
    }
  }
`;

const COLLECTIONS_QUERY = `
  query getCollections($first: Int = 20) {
    collections(first: $first) {
      edges {
        node {
          id
          handle
          title
          description
          image {
            url
          }
        }
      }
    }
  }
`;

const SEARCH_PRODUCTS_QUERY = `
  query searchProducts($query: String!, $first: Int = 20) {
    products(first: $first, query: $query) {
      edges {
        node {
          id
          title
          handle
          description
          productType
          tags
          availableForSale
          collections(first: 5) {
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

const CART_FRAGMENT = `
  fragment cartDetails on Cart {
    id
    checkoutUrl
    totalQuantity
    cost {
      subtotalAmount {
        amount
        currencyCode
      }
    }
    lines(first: 100) {
      edges {
        node {
          id
          quantity
          merchandise {
            ... on ProductVariant {
              id
              title
              price {
                amount
              }
              product {
                id
                title
                handle
                description
                productType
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
                images(first: 2) {
                  edges {
                    node {
                      url
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
`;

const CART_CREATE_MUTATION = `
  ${CART_FRAGMENT}
  mutation cartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        ...cartDetails
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const CART_ADD_LINES_MUTATION = `
  ${CART_FRAGMENT}
  mutation cartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        ...cartDetails
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const CART_UPDATE_LINES_MUTATION = `
  ${CART_FRAGMENT}
  mutation cartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) {
      cart {
        ...cartDetails
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const CART_REMOVE_LINES_MUTATION = `
  ${CART_FRAGMENT}
  mutation cartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
      cart {
        ...cartDetails
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const CART_FETCH_QUERY = `
  ${CART_FRAGMENT}
  query getCart($cartId: ID!) {
    cart(id: $cartId) {
      ...cartDetails
    }
  }
`;

function mapShopifyNodeToProduct(node: any): Product {
  const price = parseFloat(node.priceRange?.minVariantPrice?.amount || "0");
  const compareAtPrice = parseFloat(node.compareAtPriceRange?.minVariantPrice?.amount || "0");
  const originalPrice = compareAtPrice > price ? compareAtPrice : Math.round(price * 1.25 * 100) / 100;

  const images = node.images?.edges?.map((e: any) => e.node.url) || ["/assets/images/placeholder.jpg"];

  const collections = node.collections?.edges?.map((e: any) => e.node.handle) || [];
  const primaryCategory = collections[0] || node.productType?.toLowerCase().replace(/\s+/g, "-") || "dresses";

  const sizeOption = node.options?.find((o: any) => o.name.toLowerCase() === "size");
  const sizes = sizeOption?.values || ["XS", "S", "M", "L", "XL"];

  const variants = node.variants?.edges?.map((e: any) => ({
    id: e.node.id,
    title: e.node.title,
    availableForSale: e.node.availableForSale,
    price: parseFloat(e.node.price?.amount || "0"),
  })) || [];

  return {
    id: node.id.split("/").pop() || node.handle,
    shopifyId: node.id,
    name: node.title,
    slug: node.handle,
    price,
    originalPrice,
    category: primaryCategory,
    collections,
    images,
    description: node.description || `${node.title} - Exclusively available at WE4U.`,
    details: [
      `Official Shopify Catalog Item`,
      `Product Type: ${node.productType || "Apparel"}`,
      `Available Sizes: ${sizes.join(", ")}`,
      `Tags: ${(node.tags || []).join(", ") || "Fashion, WE4U"}`,
      `Standard Fit`,
      `Hand Wash Cold`,
    ],
    sizes,
    availableForSale: node.availableForSale ?? true,
    tags: node.tags || [],
    variants,
  };
}

function parseShopifyCartResponse(cart: any): ShopifyCart {
  const lines: ShopifyCartItem[] = (cart.lines?.edges || []).map((edge: any) => {
    const node = edge.node;
    const merch = node.merchandise;
    const prodNode = merch.product;

    const prod = mapShopifyNodeToProduct(prodNode);
    return {
      lineId: node.id,
      merchandiseId: merch.id,
      product: {
        ...prod,
        price: parseFloat(merch.price?.amount || prod.price.toString()),
      },
      quantity: node.quantity,
      size: merch.title !== "Default Title" ? merch.title : "Standard",
    };
  });

  return {
    id: cart.id,
    checkoutUrl: cart.checkoutUrl,
    totalQuantity: cart.totalQuantity,
    subtotalAmount: parseFloat(cart.cost?.subtotalAmount?.amount || "0"),
    lines,
  };
}

export async function fetchShopifyProducts(): Promise<Product[]> {
  try {
    const data = await shopifyFetch<{
      products: {
        edges: Array<{ node: any }>;
      };
    }>({ query: PRODUCTS_QUERY });

    return data.products.edges.map((edge) => mapShopifyNodeToProduct(edge.node));
  } catch (err) {
    console.error("fetchShopifyProducts error:", err);
    return [];
  }
}

export async function fetchShopifyProductBySlug(slug: string): Promise<Product | null> {
  try {
    const data = await shopifyFetch<{
      productByHandle: any;
    }>({
      query: PRODUCT_BY_SLUG_QUERY,
      variables: { handle: slug },
    });

    if (!data.productByHandle) return null;
    return mapShopifyNodeToProduct(data.productByHandle);
  } catch (err) {
    console.error("fetchShopifyProductBySlug error:", err);
    return null;
  }
}

export async function fetchShopifyCollections(): Promise<ShopifyCollection[]> {
  try {
    const data = await shopifyFetch<{
      collections: {
        edges: Array<{ node: any }>;
      };
    }>({ query: COLLECTIONS_QUERY });

    return data.collections.edges.map((edge) => ({
      id: edge.node.id,
      handle: edge.node.handle,
      title: edge.node.title,
      description: edge.node.description || "",
      image: edge.node.image?.url || "",
    }));
  } catch (err) {
    console.error("fetchShopifyCollections error:", err);
    return [];
  }
}

export async function searchShopifyProducts(queryText: string): Promise<Product[]> {
  try {
    const data = await shopifyFetch<{
      products: {
        edges: Array<{ node: any }>;
      };
    }>({
      query: SEARCH_PRODUCTS_QUERY,
      variables: { query: queryText },
    });

    return data.products.edges.map((edge) => mapShopifyNodeToProduct(edge.node));
  } catch (err) {
    console.error("searchShopifyProducts error:", err);
    return [];
  }
}

export async function createShopifyCheckoutUrl(
  lines: Array<{ merchandiseId: string; quantity: number }>
): Promise<string | null> {
  try {
    const data = await shopifyFetch<{
      cartCreate: {
        cart: { checkoutUrl: string };
        userErrors: Array<{ field: string; message: string }>;
      };
    }>({
      query: CART_CREATE_MUTATION,
      variables: {
        input: { lines },
      },
    });

    if (data.cartCreate?.cart?.checkoutUrl) {
      return data.cartCreate.cart.checkoutUrl;
    }
    return null;
  } catch (err) {
    console.error("createShopifyCheckoutUrl error:", err);
    return null;
  }
}

export async function createShopifyCart(
  lines: Array<{ merchandiseId: string; quantity: number }> = []
): Promise<ShopifyCart | null> {
  try {
    const data = await shopifyFetch<{
      cartCreate: {
        cart: any;
        userErrors: Array<{ field: string; message: string }>;
      };
    }>({
      query: CART_CREATE_MUTATION,
      variables: { input: { lines } },
    });

    if (data.cartCreate?.cart) {
      return parseShopifyCartResponse(data.cartCreate.cart);
    }
    return null;
  } catch (err) {
    console.error("createShopifyCart error:", err);
    return null;
  }
}

export async function fetchShopifyCart(cartId: string): Promise<ShopifyCart | null> {
  try {
    const data = await shopifyFetch<{ cart: any }>({
      query: CART_FETCH_QUERY,
      variables: { cartId },
    });

    if (data.cart) {
      return parseShopifyCartResponse(data.cart);
    }
    return null;
  } catch (err) {
    console.error("fetchShopifyCart error:", err);
    return null;
  }
}

export async function addLinesToShopifyCart(
  cartId: string,
  lines: Array<{ merchandiseId: string; quantity: number }>
): Promise<ShopifyCart | null> {
  try {
    const data = await shopifyFetch<{
      cartLinesAdd: {
        cart: any;
        userErrors: Array<{ field: string; message: string }>;
      };
    }>({
      query: CART_ADD_LINES_MUTATION,
      variables: { cartId, lines },
    });

    if (data.cartLinesAdd?.cart) {
      return parseShopifyCartResponse(data.cartLinesAdd.cart);
    }
    return null;
  } catch (err) {
    console.error("addLinesToShopifyCart error:", err);
    return null;
  }
}

export async function updateShopifyCartLine(
  cartId: string,
  lines: Array<{ id: string; quantity: number }>
): Promise<ShopifyCart | null> {
  try {
    const data = await shopifyFetch<{
      cartLinesUpdate: {
        cart: any;
        userErrors: Array<{ field: string; message: string }>;
      };
    }>({
      query: CART_UPDATE_LINES_MUTATION,
      variables: { cartId, lines },
    });

    if (data.cartLinesUpdate?.cart) {
      return parseShopifyCartResponse(data.cartLinesUpdate.cart);
    }
    return null;
  } catch (err) {
    console.error("updateShopifyCartLine error:", err);
    return null;
  }
}

export async function removeShopifyCartLine(
  cartId: string,
  lineIds: string[]
): Promise<ShopifyCart | null> {
  try {
    const data = await shopifyFetch<{
      cartLinesRemove: {
        cart: any;
        userErrors: Array<{ field: string; message: string }>;
      };
    }>({
      query: CART_REMOVE_LINES_MUTATION,
      variables: { cartId, lineIds },
    });

    if (data.cartLinesRemove?.cart) {
      return parseShopifyCartResponse(data.cartLinesRemove.cart);
    }
    return null;
  } catch (err) {
    console.error("removeShopifyCartLine error:", err);
    return null;
  }
}

// Export high level aliases
export const getProducts = fetchShopifyProducts;
export const getProductBySlug = fetchShopifyProductBySlug;
export async function getProductsByCategory(category: string): Promise<Product[]> {
  const all = await fetchShopifyProducts();
  if (category === "collections") return all;
  return all.filter(
    (p) =>
      p.category === category ||
      (p.collections && p.collections.includes(category))
  );
}
export const searchProducts = searchShopifyProducts;
