const domain =
  process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN ||
  process.env.SHOPIFY_STORE_DOMAIN ||
  "zze0ac-fj.myshopify.com";

const storefrontAccessToken =
  process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN ||
  process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN ||
  "5de680c64c4046456eb3073686f088bf";

const cleanDomain = domain.replace(/^https?:\/\//, "").replace(/\/$/, "");
const endpoint = `https://${cleanDomain}/api/2024-01/graphql.json`;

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

export interface ShopifyAddress {
  id?: string;
  name: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface ShopifyOrderItem {
  name: string;
  qty: number;
  price: number;
}

export interface ShopifyOrder {
  id: string;
  dbId: string;
  date: string;
  status: string;
  financialStatus: string;
  fulfillmentStatus: string;
  total: number;
  items: ShopifyOrderItem[];
  shippingAddress?: ShopifyAddress;
}

export interface ShopifyCustomer {
  id: string;
  email: string;
  fullName: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  defaultAddress?: ShopifyAddress;
  addresses?: ShopifyAddress[];
  orders?: ShopifyOrder[];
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
  const queryName = query.trim().split("\n")[0] || "GraphQL Query";
  console.log(`🛒 [SHOPIFY API REQUEST]: ${queryName}`, { endpoint, variables });

  if (!isShopifyConfigured()) {
    console.error("❌ [SHOPIFY CONFIG ERROR]: Domain or Storefront Token missing/invalid", {
      domain,
      storefrontAccessToken: storefrontAccessToken ? "SET" : "MISSING",
    });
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
  console.log(`🛒 [SHOPIFY API RESPONSE]: ${queryName} | Status: ${response.status}`, {
    hasData: Boolean(body.data),
    errorCount: body.errors ? body.errors.length : 0,
  });

  if (body.errors) {
    console.error("❌ [SHOPIFY GRAPHQL ERROR]:", body.errors);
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

// --- SHOPIFY CUSTOMER ACCOUNT GRAPHQL MUTATIONS --- //

const CUSTOMER_ACCESS_TOKEN_CREATE_MUTATION = `
  mutation customerAccessTokenCreate($input: CustomerAccessTokenCreateInput!) {
    customerAccessTokenCreate(input: $input) {
      customerAccessToken {
        accessToken
        expiresAt
      }
      customerUserErrors {
        code
        field
        message
      }
    }
  }
`;

const CUSTOMER_CREATE_MUTATION = `
  mutation customerCreate($input: CustomerCreateInput!) {
    customerCreate(input: $input) {
      customer {
        id
        email
        firstName
        lastName
      }
      customerUserErrors {
        code
        field
        message
      }
    }
  }
`;

const CUSTOMER_RECOVER_MUTATION = `
  mutation customerRecover($email: String!) {
    customerRecover(email: $email) {
      customerUserErrors {
        code
        field
        message
      }
    }
  }
`;

const CUSTOMER_FETCH_QUERY = `
  query getCustomer($customerAccessToken: String!) {
    customer(customerAccessToken: $customerAccessToken) {
      id
      firstName
      lastName
      displayName
      email
      phone
      defaultAddress {
        id
        address1
        city
        province
        zip
        country
        phone
      }
      addresses(first: 10) {
        edges {
          node {
            id
            address1
            city
            province
            zip
            country
            phone
          }
        }
      }
      orders(first: 20) {
        edges {
          node {
            id
            name
            orderNumber
            processedAt
            financialStatus
            fulfillmentStatus
            currentTotalPrice {
              amount
            }
            shippingAddress {
              address1
              city
              province
              zip
              country
            }
            lineItems(first: 20) {
              edges {
                node {
                  title
                  quantity
                  variant {
                    title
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
    }
  }
`;

const CUSTOMER_UPDATE_MUTATION = `
  mutation customerUpdate($customerAccessToken: String!, $customer: CustomerUpdateInput!) {
    customerUpdate(customerAccessToken: $customerAccessToken, customer: $customer) {
      customer {
        id
        firstName
        lastName
        email
        phone
      }
      customerUserErrors {
        code
        field
        message
      }
    }
  }
`;

function normalizeCategory(type: string, collections: string[], tags: string[], title: string): string {
  const combined = `${type} ${collections.join(" ")} ${tags.join(" ")} ${title}`.toLowerCase();
  
  if (combined.includes("dress") || combined.includes("skirt") || combined.includes("gown") || combined.includes("one-piece")) {
    return "dresses";
  }
  if (combined.includes("top") || combined.includes("shirt") || combined.includes("tee") || combined.includes("vest") || combined.includes("blouse") || combined.includes("cami")) {
    return "tops";
  }
  if (combined.includes("bottom") || combined.includes("short") || combined.includes("pant") || combined.includes("trouser")) {
    return "bottoms";
  }
  if (combined.includes("active") || combined.includes("gym") || combined.includes("sport")) {
    return "activewear";
  }
  if (combined.includes("co-ord") || combined.includes("set") || combined.includes("two-piece")) {
    return "co-ords";
  }

  return collections[0] || type.toLowerCase().replace(/\s+/g, "-") || "dresses";
}

function mapShopifyNodeToProduct(node: any): Product {
  const price = parseFloat(node.priceRange?.minVariantPrice?.amount || "0");
  const compareAtPrice = parseFloat(node.compareAtPriceRange?.minVariantPrice?.amount || "0");
  const originalPrice = compareAtPrice > price ? compareAtPrice : Math.round(price * 1.25 * 100) / 100;

  const images = node.images?.edges?.map((e: any) => e.node.url) || ["/assets/images/placeholder.jpg"];

  const rawCollections = node.collections?.edges?.map((e: any) => e.node.handle) || [];
  const tags = node.tags || [];
  const title = node.title || "";
  const productType = node.productType || "";

  const category = normalizeCategory(productType, rawCollections, tags, title);

  const collections = Array.from(
    new Set([
      ...rawCollections,
      category,
      productType.toLowerCase().replace(/\s+/g, "-"),
      ...tags.map((t: string) => t.toLowerCase().replace(/\s+/g, "-")),
    ])
  );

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
    category,
    collections,
    images,
    description: node.description || `${node.title} - Exclusively available at WE4U.`,
    details: [
      `Official Shopify Catalog Item`,
      `Product Type: ${productType || "Apparel"}`,
      `Available Sizes: ${sizes.join(", ")}`,
      `Tags: ${tags.join(", ") || "Fashion, WE4U"}`,
      `Standard Fit`,
      `Hand Wash Cold`,
    ],
    sizes,
    availableForSale: node.availableForSale ?? true,
    tags,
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

// --- SHOPIFY CUSTOMER ACCOUNT HELPER FUNCTIONS --- //

export async function loginShopifyCustomer(email: string, password: string): Promise<{ token: string; expiresAt: string } | null> {
  try {
    const data = await shopifyFetch<{
      customerAccessTokenCreate: {
        customerAccessToken: { accessToken: string; expiresAt: string } | null;
        customerUserErrors: Array<{ message: string }>;
      };
    }>({
      query: CUSTOMER_ACCESS_TOKEN_CREATE_MUTATION,
      variables: { input: { email, password } },
    });

    const res = data.customerAccessTokenCreate;
    if (res.customerUserErrors && res.customerUserErrors.length > 0) {
      throw new Error(res.customerUserErrors[0].message);
    }

    if (res.customerAccessToken) {
      return {
        token: res.customerAccessToken.accessToken,
        expiresAt: res.customerAccessToken.expiresAt,
      };
    }
    return null;
  } catch (err: any) {
    console.error("loginShopifyCustomer error:", err);
    throw err;
  }
}

export async function registerShopifyCustomer(input: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}): Promise<boolean> {
  try {
    const data = await shopifyFetch<{
      customerCreate: {
        customer: any;
        customerUserErrors: Array<{ message: string }>;
      };
    }>({
      query: CUSTOMER_CREATE_MUTATION,
      variables: { input },
    });

    const res = data.customerCreate;
    if (res.customerUserErrors && res.customerUserErrors.length > 0) {
      throw new Error(res.customerUserErrors[0].message);
    }

    return Boolean(res.customer);
  } catch (err: any) {
    console.error("registerShopifyCustomer error:", err);
    throw err;
  }
}

export async function recoverShopifyCustomerPassword(email: string): Promise<boolean> {
  try {
    const data = await shopifyFetch<{
      customerRecover: {
        customerUserErrors: Array<{ message: string }>;
      };
    }>({
      query: CUSTOMER_RECOVER_MUTATION,
      variables: { email },
    });

    const res = data.customerRecover;
    if (res.customerUserErrors && res.customerUserErrors.length > 0) {
      throw new Error(res.customerUserErrors[0].message);
    }

    return true;
  } catch (err: any) {
    console.error("recoverShopifyCustomerPassword error:", err);
    throw err;
  }
}

export async function fetchShopifyCustomer(customerAccessToken: string): Promise<ShopifyCustomer | null> {
  try {
    const data = await shopifyFetch<{ customer: any }>({
      query: CUSTOMER_FETCH_QUERY,
      variables: { customerAccessToken },
    });

    if (!data.customer) return null;
    const c = data.customer;

    const addresses: ShopifyAddress[] = (c.addresses?.edges || []).map((e: any) => ({
      id: e.node.id,
      name: `${c.firstName || ""} ${c.lastName || ""}`.trim() || c.displayName,
      phone: e.node.phone || c.phone || "",
      line1: e.node.address1 || "",
      city: e.node.city || "",
      state: e.node.province || "",
      postalCode: e.node.zip || "",
      country: e.node.country || "",
    }));

    const orders: ShopifyOrder[] = (c.orders?.edges || []).map((e: any) => {
      const node = e.node;
      return {
        id: node.name || `#${node.orderNumber}`,
        dbId: node.id,
        date: new Date(node.processedAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        status: node.fulfillmentStatus || node.financialStatus || "Processed",
        financialStatus: node.financialStatus || "PAID",
        fulfillmentStatus: node.fulfillmentStatus || "UNFULFILLED",
        total: parseFloat(node.currentTotalPrice?.amount || "0"),
        items: (node.lineItems?.edges || []).map((itemEdge: any) => ({
          name: itemEdge.node.title,
          qty: itemEdge.node.quantity,
          price: parseFloat(itemEdge.node.variant?.price?.amount || "0"),
        })),
        shippingAddress: node.shippingAddress ? {
          name: `${c.firstName || ""} ${c.lastName || ""}`.trim(),
          phone: c.phone || "",
          line1: node.shippingAddress.address1 || "",
          city: node.shippingAddress.city || "",
          state: node.shippingAddress.province || "",
          postalCode: node.shippingAddress.zip || "",
          country: node.shippingAddress.country || "",
        } : undefined,
      };
    });

    return {
      id: c.id,
      email: c.email,
      fullName: `${c.firstName || ""} ${c.lastName || ""}`.trim() || c.displayName || c.email,
      firstName: c.firstName,
      lastName: c.lastName,
      phone: c.phone,
      defaultAddress: addresses[0],
      addresses,
      orders,
    };
  } catch (err) {
    console.error("fetchShopifyCustomer error:", err);
    return null;
  }
}

export async function updateShopifyCustomer(
  customerAccessToken: string,
  customerInput: { firstName?: string; lastName?: string; phone?: string; password?: string }
): Promise<boolean> {
  try {
    const data = await shopifyFetch<{
      customerUpdate: {
        customer: any;
        customerUserErrors: Array<{ message: string }>;
      };
    }>({
      query: CUSTOMER_UPDATE_MUTATION,
      variables: { customerAccessToken, customer: customerInput },
    });

    const res = data.customerUpdate;
    if (res.customerUserErrors && res.customerUserErrors.length > 0) {
      throw new Error(res.customerUserErrors[0].message);
    }

    return Boolean(res.customer);
  } catch (err: any) {
    console.error("updateShopifyCustomer error:", err);
    throw err;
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
