import { supabase } from "../client";
import { isShopifyConfigured, fetchShopifyProducts, fetchShopifyProductBySlug, searchShopifyProducts } from "../../shopify";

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

export interface DbProductRow {
  id: string;
  name: string;
  slug: string;
  price: number;
  original_price: number;
  category: string;
  images: string[];
  description: string;
  details: string[];
}

export const products: Product[] = [
  {
    id: "prod_1",
    name: "Ribbed Square Neck Tank Top",
    slug: "ribbed-square-neck-tank-top",
    price: 30.99,
    originalPrice: 41.84,
    category: "tops",
    images: [
      "/assets/images/O1CN01IkT0CB1wubEl3qL0a__3267756368-0-cib.jpg.jpeg",
      "/assets/images/O1CN01IkT0CB1wubEl3qL0a__3267756368-0-cib.jpg_1.jpeg",
      "/assets/images/O1CN01IkT0CB1wubEl3qL0a__3267756368-0-cib.jpg_2.jpeg",
    ],
    description: "A chic, minimalist ribbed tank top featuring a clean square neckline. Perfect for styling on warm summer days or layering under jackets.",
    details: ["Ribbed knit fabric", "Square neckline", "Slim fit", "95% Cotton, 5% Spandex", "Hand wash cold"],
    sizes: ["S", "M", "L"],
  },
  {
    id: "prod_2",
    name: "Lace Trim Twist Front Cami",
    slug: "lace-trim-twist-front-cami",
    price: 36.99,
    originalPrice: 49.99,
    category: "tops",
    images: [
      "/assets/images/O1CN01qx3tCi1wubFlK0b5q__3267756368-0-cib.jpg.jpeg",
      "/assets/images/O1CN01qx3tCi1wubFlK0b5q__3267756368-0-cib_1.jpeg",
      "/assets/images/O1CN01qx3tCi1wubFlK0b5q__3267756368-0-cib_2.jpeg",
    ],
    description: "A feminine camisole designed with a twist-front detail and delicate lace trim. Ideal for dressing up with high-waisted skirts or pants.",
    details: ["Twist-front detailing", "Delicate lace trim", "Adjustable straps", "Satin feel fabric", "Dry clean only"],
    sizes: ["XS", "S", "M"],
  },
  {
    id: "prod_3",
    name: "Slit Back Printed Tube Top",
    slug: "slit-back-printed-tube-top",
    price: 34.99,
    originalPrice: 47.99,
    category: "tops",
    images: [
      "/assets/images/O1CN018tmuiO1wubEltlzPs__3267756368-0-cib.jpg.jpeg",
      "/assets/images/O1CN018tmuiO1wubEltlzPs__3267756368-0-cib.jpg_1.jpeg",
      "/assets/images/O1CN018tmuiO1wubEltlzPs__3267756368-0-cib.jpg_2.jpeg",
    ],
    description: "An editorial tube top featuring an elegant graphic print and a stylish back slit detail. Built for bold styling.",
    details: ["Strapless tube design", "Graphic printed pattern", "Back slit details", "Comfortable stretch fit", "Machine wash cold"],
    sizes: ["S", "M", "L", "XL"],
  },
  {
    id: "prod_4",
    name: "Tie-Neck Contrast Short-Sleeve Dress",
    slug: "tie-neck-contrast-short-sleeve-dress",
    price: 39.99,
    originalPrice: 52.99,
    category: "dresses",
    images: [
      "/assets/images/O1CN01E3HU7K1zMCKtMKsxZ__2217524266699-0-cib.jpg.jpeg",
    ],
    description: "A slim fit short-sleeve dress with contrast trim and a tie-neck detail. Gives an editorial-minimalist look with clean proportions.",
    details: ["Tie-neck closure", "Contrast trim detailing", "Lotus leaf flare details", "Premium crepe fabric", "Hand wash cold"],
    sizes: ["XS", "S", "M", "L"],
  },
  {
    id: "prod_5",
    name: "Contrast Trim Vest & Wide Leg Pants Set",
    slug: "contrast-trim-vest-wide-leg-pants-set",
    price: 39.99,
    originalPrice: 54.00,
    category: "co-ords",
    images: [
      "/assets/images/O1CN01PmF6PI1zMCHTcTNQo__2217524266699-0-cib.jpg.jpeg",
    ],
    description: "A chic 2-piece set featuring a button-down vest with contrast trim and matching wide-leg trousers. High-end modern elegance.",
    details: ["2-Piece set (Vest + Pants)", "Contrast piping detail", "High-waist relaxed pants", "Polyester blend", "Dry clean only"],
    sizes: ["S", "M", "L"],
  },
  {
    id: "prod_6",
    name: "Asymmetric Slim Crew-Neck Long Sleeve Top",
    slug: "asymmetric-slim-crew-neck-long-sleeve-top",
    price: 27.99,
    originalPrice: 37.99,
    category: "tops",
    images: [
      "/assets/images/4a3febf5-71e5-48f8-8cda-b68867649bb8-Max.webp.jpeg",
      "/assets/images/4a3febf5-71e5-48f8-8cda-b68867649bb8-Max.webp_1.jpeg",
      "/assets/images/4a3febf5-71e5-48f8-8cda-b68867649bb8-Max.webp_2.jpeg",
    ],
    description: "A modern crew-neck long sleeve top featuring an asymmetric hem detail. Tailored for a body-hugging, sleek fit.",
    details: ["Asymmetric hemline", "Crew neckline", "Long sleeves", "Soft ribbed texture", "95% Rayon, 5% Spandex"],
    sizes: ["S", "M", "L"],
  },
  {
    id: "prod_7",
    name: "Backless Ruched Long Sleeve Crop Top",
    slug: "backless-ruched-long-sleeve-crop-top",
    price: 27.99,
    originalPrice: 37.99,
    category: "tops",
    images: [
      "/assets/images/f1cfb6a8-27c4-4a9d-8d35-53d69c494370-Max.webp.jpeg",
      "/assets/images/f1cfb6a8-27c4-4a9d-8d35-53d69c494370-Max.webp_1.jpeg",
      "/assets/images/f1cfb6a8-27c4-4a9d-8d35-53d69c494370-Max.webp_2.jpeg",
    ],
    description: "An elegant crop top featuring ruched sleeve details and a daring backless design. Perfect for elevated evening styling.",
    details: ["Backless detailing", "Ruched sleeve accents", "Cropped length", "Super soft double-layered fabric", "Hand wash only"],
    sizes: ["XS", "S", "M"],
  },
  {
    id: "prod_8",
    name: "Basic Bae Full Size V-Neck Drop Shoulder T-Shirt and Shorts Set",
    slug: "basic-bae-full-size-v-neck-drop-shoulder-t-shirt-and-shorts-set",
    price: 34.99,
    originalPrice: 47.00,
    category: "co-ords",
    images: [
      "/assets/images/ce836dec-41e8-4d5e-922f-8f831804fa6d-Max-Origin.webp.jpeg",
      "/assets/images/ce836dec-41e8-4d5e-922f-8f831804fa6d-Max-Origin.webp_1.jpeg",
    ],
    description: "A comfortable loungewear co-ord set consisting of an oversized V-neck drop shoulder tee and matching relaxed drawstring shorts.",
    details: ["Oversized V-neck top", "Relaxed drawstring shorts", "Drop-shoulder design", "Ultra-breathable cotton blend", "Machine wash warm"],
    sizes: ["M", "L", "XL"],
  },
  {
    id: "prod_9",
    name: "Belted V-Neck Long Sleeve Maxi Dress",
    slug: "belted-v-neck-long-sleeve-maxi-dress",
    price: 49.99,
    originalPrice: 74.99,
    category: "dresses",
    images: [
      "/assets/images/1cf9e9af9ec24fd7917430ef18bb435c-Max-Origin.webp.jpeg",
    ],
    description: "A beautiful flowing linen-blend maxi dress featuring a V-neck, long sleeves, and a matching fabric belt to cinch the waist.",
    details: ["Flowing maxi length", "Wrap V-neck detail", "Includes matching belt", "Breathable linen weave", "Hand wash cold"],
    sizes: ["S", "M", "L", "XL"],
  },
];

const mapUuidToId = (uuid: string) => {
  const suffix = uuid.split("-").pop() || "";
  const num = parseInt(suffix, 10);
  return `prod_${num}`;
};

export async function getProducts() {
  if (isShopifyConfigured()) {
    try {
      const shopifyProds = await fetchShopifyProducts();
      if (shopifyProds && shopifyProds.length > 0) {
        return shopifyProds;
      }
    } catch (err) {
      console.error("Shopify getProducts query failed, falling back:", err);
    }
  }

  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) throw error;

    if (!data || data.length === 0) {
      return products;
    }

    return (data as DbProductRow[]).map((p) => {
      const staticProd = products.find(sp => sp.slug === p.slug);
      return {
        id: mapUuidToId(p.id),
        name: p.name,
        slug: p.slug,
        price: Number(p.price),
        originalPrice: Number(p.original_price),
        category: p.category,
        images: p.images,
        description: p.description,
        details: p.details,
        sizes: staticProd?.sizes || ["XS", "S", "M", "L", "XL"]
      };
    });
  } catch (err) {
    console.error("getProducts database query failed, falling back to static:", err);
    return products;
  }
}

export async function getProductBySlug(slug: string) {
  if (isShopifyConfigured()) {
    try {
      const shopifyProd = await fetchShopifyProductBySlug(slug);
      if (shopifyProd) {
        return shopifyProd;
      }
    } catch (err) {
      console.error("Shopify getProductBySlug query failed, falling back:", err);
    }
  }

  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      const all = await getProducts();
      return all.find(p => p.slug === slug) || null;
    }

    const staticProd = products.find(sp => sp.slug === data.slug);
    return {
      id: mapUuidToId(data.id),
      name: data.name,
      slug: data.slug,
      price: Number(data.price),
      originalPrice: Number(data.original_price),
      category: data.category,
      images: data.images,
      description: data.description,
      details: data.details,
      sizes: staticProd?.sizes || ["XS", "S", "M", "L", "XL"]
    };
  } catch (err) {
    console.error("getProductBySlug database query failed, falling back to static:", err);
    return products.find(p => p.slug === slug) || null;
  }
}

export async function getProductsByCategory(category: string) {
  if (isShopifyConfigured()) {
    try {
      const shopifyProds = await fetchShopifyProducts();
      if (shopifyProds && shopifyProds.length > 0) {
        if (category === "collections") return shopifyProds;
        return shopifyProds.filter(
          (p) =>
            p.category === category ||
            (p.collections && p.collections.includes(category))
        );
      }
    } catch (err) {
      console.error("Shopify getProductsByCategory query failed, falling back:", err);
    }
  }

  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("category", category);

    if (error) throw error;

    if (!data || data.length === 0) {
      const all = await getProducts();
      return all.filter(p => p.category === category);
    }

    return (data as DbProductRow[]).map((p) => {
      const staticProd = products.find(sp => sp.slug === p.slug);
      return {
        id: mapUuidToId(p.id),
        name: p.name,
        slug: p.slug,
        price: Number(p.price),
        originalPrice: Number(p.original_price),
        category: p.category,
        images: p.images,
        description: p.description,
        details: p.details,
        sizes: staticProd?.sizes || ["XS", "S", "M", "L", "XL"]
      };
    });
  } catch (err) {
    console.error("getProductsByCategory database query failed, falling back to static:", err);
    return products.filter(p => p.category === category);
  }
}

export async function searchProducts(queryText: string): Promise<Product[]> {
  if (!queryText || queryText.trim() === "") return [];

  if (isShopifyConfigured()) {
    try {
      const shopifyResults = await searchShopifyProducts(queryText);
      if (shopifyResults && shopifyResults.length > 0) {
        return shopifyResults;
      }
    } catch (err) {
      console.error("Shopify search failed, falling back:", err);
    }
  }

  const all = await getProducts();
  const q = queryText.toLowerCase();
  return all.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      ("tags" in p && Array.isArray((p as any).tags) && (p as any).tags.some((t: string) => t.toLowerCase().includes(q)))
  );
}
