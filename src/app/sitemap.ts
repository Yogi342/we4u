import { MetadataRoute } from "next";
import { fetchShopifyProducts, fetchShopifyCollections } from "@/lib/shopify";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://we4u.online";

  // Static routes
  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/about",
    "/collections",
    "/dresses",
    "/tops",
    "/bottoms",
    "/activewear",
    "/co-ords",
    "/sale",
    "/cart",
    "/contact",
    "/faq",
    "/shipping",
    "/returns",
    "/privacy",
    "/terms",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date().toISOString(),
    changeFrequency: "daily",
    priority: route === "" ? 1.0 : 0.8,
  }));

  // Dynamic product routes from Shopify
  try {
    const products = await fetchShopifyProducts();
    const productRoutes: MetadataRoute.Sitemap = products.map((prod) => ({
      url: `${baseUrl}/product/${prod.slug}`,
      lastModified: new Date().toISOString(),
      changeFrequency: "weekly",
      priority: 0.9,
    }));

    const collections = await fetchShopifyCollections();
    const collectionRoutes: MetadataRoute.Sitemap = collections.map((col) => ({
      url: `${baseUrl}/${col.handle}`,
      lastModified: new Date().toISOString(),
      changeFrequency: "daily",
      priority: 0.85,
    }));

    return [...staticRoutes, ...productRoutes, ...collectionRoutes];
  } catch (err) {
    console.error("Error generating sitemap:", err);
    return staticRoutes;
  }
}
