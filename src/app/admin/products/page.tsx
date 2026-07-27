"use client";

import { useEffect, useState } from "react";
import { supabaseAdmin as supabase } from "@/lib/supabase/adminClient";
import { 
  Package, 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  X, 
  AlertCircle,
  CheckCircle,
  FileText,
  Upload,
  Loader2
} from "lucide-react";
import { Animated, Stagger, Interactive } from "@/components/ui/Animated";
import { TableSkeleton } from "@/components/ui/TableSkeleton";

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  originalPrice: number;
  category: string;
  images: string[];
  description: string;
  details: string[];
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  
  // Notification states
  const [successMsg, setSuccessMsg] = useState("");

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    price: "",
    originalPrice: "",
    category: "",
    description: "",
    detailsRaw: "", // Newline-separated bullets
    imagesRaw: "",  // Newline-separated URLs
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");
      
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      if (!token) {
        setError("Not authenticated");
        setLoading(false);
        return;
      }

      // Fetch categories
      const { data: catData } = await supabase.from("categories").select("*");
      setCategories(catData || []);

      // Fetch products (invokes frontend query helper which self-seeds if needed)
      // Since our query helper is in src/lib/supabase/queries/products.ts, we can fetch
      // directly from Supabase to get the actual database contents in real time.
      const { data: prodData, error: prodError } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (prodError) throw prodError;

      const mappedProds = (prodData || []).map((p: any) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: Number(p.price),
        originalPrice: Number(p.original_price),
        category: p.category,
        images: p.images || [],
        description: p.description || "",
        details: p.details || []
      }));

      setProducts(mappedProds);
    } catch (err) {
      console.error(err);
      setError("An error occurred while loading inventory data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenAddForm = () => {
    setEditingProduct(null);
    setFormData({
      name: "",
      slug: "",
      price: "",
      originalPrice: "",
      category: categories[0]?.slug || "",
      description: "",
      detailsRaw: "Premium quality fabric\nComfortable stretch fit\nEditorial minimal style",
      imagesRaw: "/assets/images/1cf9e9af9ec24fd7917430ef18bb435c-Max-Origin.webp.jpeg",
    });
    setFormErrors({});
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (prod: Product) => {
    setEditingProduct(prod);
    setFormData({
      name: prod.name,
      slug: prod.slug,
      price: prod.price.toString(),
      originalPrice: prod.originalPrice.toString(),
      category: prod.category,
      description: prod.description,
      detailsRaw: prod.details.join("\n"),
      imagesRaw: prod.images.join("\n"),
    });
    setFormErrors({});
    setIsFormOpen(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const updated = { ...prev, [name]: value };
      
      // Auto-generate slug from name if adding
      if (name === "name" && !editingProduct) {
        updated.slug = value
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
      }
      return updated;
    });
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const tempErrors: Record<string, string> = {};
    
    // Validations
    if (!formData.name) tempErrors.name = "Name is required";
    if (!formData.slug) tempErrors.slug = "Slug is required";
    if (!formData.price || isNaN(Number(formData.price)) || Number(formData.price) < 0) {
      tempErrors.price = "Enter a valid positive price";
    }
    if (!formData.originalPrice || isNaN(Number(formData.originalPrice)) || Number(formData.originalPrice) < 0) {
      tempErrors.originalPrice = "Enter a valid positive original price";
    }
    if (!formData.category) tempErrors.category = "Category is required";
    if (!formData.description) tempErrors.description = "Description is required";
    if (!formData.imagesRaw) tempErrors.imagesRaw = "At least one image URL is required";

    setFormErrors(tempErrors);
    if (Object.keys(tempErrors).length > 0) return;

    try {
      setFormSubmitting(true);
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      const payload = {
        name: formData.name,
        slug: formData.slug,
        price: Number(formData.price),
        original_price: Number(formData.originalPrice),
        category: formData.category,
        description: formData.description,
        details: formData.detailsRaw.split("\n").filter(line => line.trim() !== ""),
        images: formData.imagesRaw.split("\n").filter(line => line.trim() !== ""),
      };

      const method = editingProduct ? "PUT" : "POST";
      const url = "/api/admin/products";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(editingProduct ? { id: editingProduct.id, ...payload } : payload)
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to save product");
      }

      setSuccessMsg(editingProduct ? "Product updated successfully!" : "New product created successfully!");
      setIsFormOpen(false);
      fetchData(); // Refresh list
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err: any) {
      console.error(err);
      alert(err.message || "An error occurred while saving product.");
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type
    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      return;
    }

    try {
      setUploading(true);
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      if (!token) {
        alert("Authentication required");
        return;
      }

      const body = new FormData();
      body.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to upload image.");
      }

      const data = await res.json();
      if (data.success && data.url) {
        const currentUrls = formData.imagesRaw.trim();
        const updatedUrls = currentUrls
          ? `${currentUrls}\n${data.url}`
          : data.url;
        
        setFormData(prev => ({
          ...prev,
          imagesRaw: updatedUrls
        }));
      }
    } catch (err: any) {
      console.error("Upload error:", err);
      alert(err.message || "An error occurred during file upload.");
    } finally {
      setUploading(false);
      // Reset input value so same file can be uploaded again
      e.target.value = "";
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    const urls = formData.imagesRaw.split("\n").filter(url => url.trim() !== "");
    const updatedUrls = urls.filter((_, idx) => idx !== indexToRemove).join("\n");
    setFormData(prev => ({ ...prev, imagesRaw: updatedUrls }));
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      const res = await fetch(`/api/admin/products?id=${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        throw new Error("Failed to delete product");
      }

      setSuccessMsg("Product deleted successfully!");
      fetchData(); // Refresh list
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error(err);
      alert("Failed to delete product.");
    }
  };

  const formatPrice = (val: number) => {
    return `$${val.toFixed(2)}`;
  };

  // Filter & Search Logic
  const filteredProducts = products.filter(prod => {
    const matchesSearch = 
      prod.name.toLowerCase().includes(search.toLowerCase()) || 
      prod.slug.toLowerCase().includes(search.toLowerCase());
    
    const matchesCategory = 
      categoryFilter === "all" || 
      prod.category.toLowerCase() === categoryFilter.toLowerCase();
    
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="flex flex-col gap-8 w-full relative">
        <div className="flex justify-between items-center">
          <div>
            <span className="text-[9px] font-sweet tracking-[0.25em] text-brand-burgundy font-semibold">INVENTORY LOGISTICS</span>
            <h1 className="font-serif text-3xl font-extrabold text-brand-dark mt-0.5">Product Management</h1>
            <p className="text-xs text-brand-muted-dark mt-1">Add, edit, or delete listings from your storefront catalog.</p>
          </div>
        </div>
        <TableSkeleton rows={6} cols={5} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 w-full relative">
      
      {/* Title Header */}
      <div className="flex justify-between items-start gap-4 flex-wrap">
        <div>
          <span className="text-[9px] font-sweet tracking-[0.25em] text-brand-burgundy">CATALOG OPERATION</span>
          <h1 className="font-serif text-3xl font-extrabold text-[#3e2724] mt-0.5">Inventory & Products</h1>
          <p className="text-xs text-brand-muted-dark mt-1">Manage catalog listings, edit descriptions, adjust pricing, and add products.</p>
        </div>
        <Interactive hover="scale" tap={true}>
          <button 
            onClick={handleOpenAddForm}
            className="bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest py-3 px-6 rounded-sm font-bold flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" /> ADD PRODUCT
          </button>
        </Interactive>
      </div>

      {/* Success Notification */}
      {successMsg && (
        <Animated className="p-4 bg-emerald-50 border border-emerald-200/50 text-emerald-800 rounded-sm text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>{successMsg}</span>
        </Animated>
      )}

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between border-b border-brand-border pb-5">
        {/* Category Filter Buttons */}
        <div className="flex items-center gap-1 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
          <button
            onClick={() => setCategoryFilter("all")}
            className={`px-3.5 py-1.5 rounded-xs text-[10px] font-sweet border tracking-wider transition-colors ${
              categoryFilter === "all" 
                ? "bg-brand-burgundy text-white border-brand-burgundy font-bold" 
                : "bg-white text-[#3e2724]/80 border-brand-border hover:bg-[#ebe5e1]/30"
            }`}
          >
            ALL CATEGORIES
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.slug)}
              className={`px-3.5 py-1.5 rounded-xs text-[10px] font-sweet border tracking-wider transition-colors ${
                categoryFilter === cat.slug 
                  ? "bg-brand-burgundy text-white border-brand-burgundy font-bold" 
                  : "bg-white text-[#3e2724]/80 border-brand-border hover:bg-[#ebe5e1]/30"
              }`}
            >
              {cat.name.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative flex items-center w-full md:w-[280px]">
          <input
            type="text"
            placeholder="Search by Name or Slug..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#fffbf7] border border-brand-border rounded-sm py-2 pl-4 pr-10 text-xs text-[#3e2724] focus:outline-none focus:border-brand-burgundy"
          />
          <Search className="w-4 h-4 text-[#3e2724]/50 absolute right-3" />
        </div>
      </div>

      {/* Product List Grid */}
      <div className="border border-brand-border rounded-md bg-[#fffbf7] shadow-xs overflow-hidden">
        <div className="overflow-x-auto min-w-full">
          <table className="min-w-full text-xs text-[#3e2724] text-left">
            <thead>
              <tr className="border-b border-brand-border bg-[#ebe5e1]/20 text-[9px] font-sweet tracking-wider text-brand-muted-dark">
                <th className="p-4 w-[60px]">IMAGE</th>
                <th className="p-4">PRODUCT DETAILS</th>
                <th className="p-4">CATEGORY</th>
                <th className="p-4">PRICE</th>
                <th className="p-4">ORIGINAL PRICE</th>
                <th className="p-4 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/60">
              {filteredProducts.map((prod) => (
                <tr key={prod.id} className="hover:bg-[#ebe5e1]/10 transition-colors">
                  <td className="p-4">
                    <div className="w-10 aspect-[3/4] bg-brand-border rounded-xs overflow-hidden flex-shrink-0">
                      {prod.images?.[0] ? (
                        <div className="w-full h-full bg-cover bg-center" style={{ backgroundImage: `url('${prod.images[0]}')` }} />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-brand-muted-dark opacity-40">
                          <Package className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-serif font-bold text-xs text-[#3e2724]">{prod.name}</span>
                      <span className="text-[10px] text-brand-muted-dark font-mono">Slug: {prod.slug}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded-xs text-[9px] font-sweet border bg-brand-burgundy/5 text-brand-burgundy border-brand-burgundy/20">
                      {prod.category.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-4 font-semibold">{formatPrice(prod.price)}</td>
                  <td className="p-4 text-brand-muted-dark line-through">{formatPrice(prod.originalPrice)}</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button 
                        onClick={() => handleOpenEditForm(prod)}
                        className="p-1.5 hover:text-brand-burgundy text-[#3e2724]/60 transition-colors"
                        title="Edit Product"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteProduct(prod.id, prod.name)}
                        className="p-1.5 hover:text-brand-burgundy text-[#3e2724]/60 transition-colors"
                        title="Delete Product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-brand-muted-dark">No products found. Add products to populate inventory.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-over Form Panel */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/35 backdrop-blur-xs transition-opacity" 
            onClick={() => setIsFormOpen(false)}
          />
          {/* Form container */}
          <Animated 
            animation="fadeLeft"
            className="relative w-full max-w-[500px] bg-[#fffbf7] h-full shadow-2xl flex flex-col justify-between z-10 border-l border-brand-border"
          >
            {/* Form Header */}
            <div className="px-6 py-5 border-b border-brand-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-brand-burgundy" />
                <h3 className="font-serif text-sm font-extrabold text-[#3e2724]">
                  {editingProduct ? "Edit Product Listing" : "Add New Product"}
                </h3>
              </div>
              <button
                onClick={() => setIsFormOpen(false)}
                className="p-1 text-[#3e2724]/60 hover:text-brand-burgundy transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Fields Body */}
            <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-4 text-xs">
              
              {/* Product Name */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-sweet text-[#3e2724] font-bold">Product Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="bg-[#fffbf7] border border-brand-border rounded-sm py-2 px-3 focus:outline-none focus:border-brand-burgundy"
                  placeholder="e.g. Linen Sleeveless Maxi Dress"
                />
                {formErrors.name && <span className="text-[9px] text-brand-burgundy">{formErrors.name}</span>}
              </div>

              {/* Product Slug */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-sweet text-[#3e2724] font-bold">Product Slug</label>
                <input
                  type="text"
                  name="slug"
                  value={formData.slug}
                  onChange={handleInputChange}
                  className="bg-[#fffbf7] border border-brand-border rounded-sm py-2 px-3 focus:outline-none focus:border-brand-burgundy font-mono"
                  placeholder="e.g. linen-sleeveless-maxi-dress"
                />
                {formErrors.slug && <span className="text-[9px] text-brand-burgundy">{formErrors.slug}</span>}
              </div>

              {/* Price and Original Price */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-sweet text-[#3e2724] font-bold">Sale Price ($)</label>
                  <input
                    type="text"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    className="bg-[#fffbf7] border border-brand-border rounded-sm py-2 px-3 focus:outline-none focus:border-brand-burgundy"
                    placeholder="e.g. 39.99"
                  />
                  {formErrors.price && <span className="text-[9px] text-brand-burgundy">{formErrors.price}</span>}
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-sweet text-[#3e2724] font-bold">Original Price ($)</label>
                  <input
                    type="text"
                    name="originalPrice"
                    value={formData.originalPrice}
                    onChange={handleInputChange}
                    className="bg-[#fffbf7] border border-brand-border rounded-sm py-2 px-3 focus:outline-none focus:border-brand-burgundy"
                    placeholder="e.g. 52.00"
                  />
                  {formErrors.originalPrice && <span className="text-[9px] text-brand-burgundy">{formErrors.originalPrice}</span>}
                </div>
              </div>

              {/* Category Dropdown */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-sweet text-[#3e2724] font-bold">Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="bg-[#fffbf7] border border-brand-border rounded-sm py-2 px-3 focus:outline-none focus:border-brand-burgundy font-sweet font-bold cursor-pointer"
                >
                  {categories.map(c => (
                    <option key={c.id} value={c.slug}>{c.name.toUpperCase()}</option>
                  ))}
                  {categories.length === 0 && (
                    <option value="">No categories available</option>
                  )}
                </select>
                {formErrors.category && <span className="text-[9px] text-brand-burgundy">{formErrors.category}</span>}
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-sweet text-[#3e2724] font-bold">Description Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                  className="bg-[#fffbf7] border border-brand-border rounded-sm py-2 px-3 focus:outline-none focus:border-brand-burgundy"
                  placeholder="Describe the product details..."
                />
                {formErrors.description && <span className="text-[9px] text-brand-burgundy">{formErrors.description}</span>}
              </div>

              {/* Details / Bullet Points */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-sweet text-[#3e2724] font-bold">Fabric & Features (One item per line)</label>
                <textarea
                  name="detailsRaw"
                  value={formData.detailsRaw}
                  onChange={handleInputChange}
                  rows={3}
                  className="bg-[#fffbf7] border border-brand-border rounded-sm py-2 px-3 focus:outline-none focus:border-brand-burgundy"
                  placeholder="e.g. 100% breathable linen&#10;Adjustable strap ties&#10;Cold hand wash only"
                />
              </div>

              {/* Image Upload Gallery */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-sweet text-[#3e2724] font-bold">Product Images</label>
                
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-1">
                  {formData.imagesRaw.split("\n").filter(url => url.trim() !== "").map((url, idx) => (
                    <div key={idx} className="relative group aspect-square rounded-sm overflow-hidden border border-brand-border bg-[#ebe5e1]/20 shadow-xs">
                      <img src={url} alt={`Product image ${idx + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        className="absolute top-1 right-1 bg-brand-burgundy/90 hover:bg-brand-burgundy text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-sm cursor-pointer"
                        title="Remove image"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}

                  {/* Add Image Upload Box */}
                  <label className="border border-dashed border-brand-border/80 hover:border-brand-burgundy/60 rounded-sm aspect-square flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors duration-200 bg-[#fffbf7] text-[#3e2724]/60 hover:text-brand-burgundy">
                    {uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 text-brand-burgundy animate-spin" />
                        <span className="text-[8px] font-sweet text-brand-burgundy font-bold tracking-wider">UPLOADING...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        <span className="text-[8px] font-sweet font-bold tracking-wider">ADD IMAGE</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                </div>
                {formErrors.imagesRaw && <span className="text-[9px] text-brand-burgundy">{formErrors.imagesRaw}</span>}
              </div>

              {/* Form Actions Footer inside scrollable */}
              <div className="pt-4 border-t border-brand-border mt-2 flex gap-3">
                <Interactive hover="scale" className="flex-1">
                  <button
                    type="submit"
                    disabled={formSubmitting}
                    className="w-full bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest py-3.5 rounded-sm font-bold disabled:opacity-50"
                  >
                    {formSubmitting ? "SAVING..." : "SAVE PRODUCT LISTING"}
                  </button>
                </Interactive>
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-6 border border-brand-border hover:bg-[#ebe5e1]/40 rounded-sm font-sweet text-[10px] tracking-widest"
                >
                  CANCEL
                </button>
              </div>

            </form>
          </Animated>
        </div>
      )}

    </div>
  );
}
