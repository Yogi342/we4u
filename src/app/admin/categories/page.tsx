"use client";

import { useEffect, useState } from "react";
import { supabaseAdmin as supabase } from "@/lib/supabase/adminClient";
import { 
  FolderTree, 
  Plus, 
  Trash2, 
  AlertCircle,
  CheckCircle,
  Hash
} from "lucide-react";
import { Animated, Stagger, Interactive } from "@/components/ui/Animated";
import { TableSkeleton } from "@/components/ui/TableSkeleton";

interface Category {
  id: string;
  name: string;
  slug: string;
}

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Form states
  const [newCatName, setNewCatName] = useState("");
  const [newCatSlug, setNewCatSlug] = useState("");
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Notification states
  const [successMsg, setSuccessMsg] = useState("");

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("name", { ascending: true });

      if (error) throw error;
      setCategories(data || []);
    } catch (err) {
      console.error(err);
      setError("An error occurred while fetching product categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setNewCatName(val);
    // Auto-generate slug
    setNewCatSlug(
      val.toLowerCase()
         .replace(/[^a-z0-9]+/g, "-")
         .replace(/(^-|-$)/g, "")
    );
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    
    if (!newCatName || !newCatSlug) {
      setFormError("Both name and slug are required.");
      return;
    }

    try {
      setFormSubmitting(true);
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: newCatName, slug: newCatSlug })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to create category");
      }

      setNewCatName("");
      setNewCatSlug("");
      setSuccessMsg("Category created successfully!");
      fetchCategories(); // Refresh list
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err: any) {
      console.error(err);
      setFormError(err.message || "Failed to create category.");
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete category "${name}"? This might cause product categorization mismatches if products are still listed under it.`)) return;

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      const res = await fetch(`/api/admin/categories?id=${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        throw new Error("Failed to delete category");
      }

      setSuccessMsg("Category deleted successfully.");
      fetchCategories(); // Refresh list
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error(err);
      alert("Failed to delete category.");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-8 w-full">
        <div>
          <span className="text-[9px] font-sweet tracking-[0.25em] text-brand-burgundy font-semibold">COLLECTION CLASSIFICATIONS</span>
          <h1 className="font-serif text-3xl font-extrabold text-[#3e2724] mt-0.5">Category Management</h1>
          <p className="text-xs text-brand-muted-dark mt-1">Organize and restructure categories dynamically to filter products.</p>
        </div>
        <TableSkeleton rows={4} cols={3} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 text-center max-w-[400px] mx-auto flex flex-col items-center gap-4">
        <AlertCircle className="w-8 h-8 text-brand-burgundy" />
        <div>
          <h3 className="font-serif text-sm font-bold text-[#3e2724]">Failed to Load Categories</h3>
          <p className="text-xs text-brand-muted-dark mt-1 leading-relaxed">{error}</p>
        </div>
        <button 
          onClick={fetchCategories}
          className="bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest py-2 px-6 rounded-sm font-bold"
        >
          RETRY
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 w-full">
      
      {/* Title */}
      <div>
        <span className="text-[9px] font-sweet tracking-[0.25em] text-brand-burgundy">SYSTEM TAXONOMY</span>
        <h1 className="font-serif text-3xl font-extrabold text-[#3e2724] mt-0.5">Categories Management</h1>
        <p className="text-xs text-brand-muted-dark mt-1">Configure store departments, slug hierarchies, and catalog structures.</p>
      </div>

      {/* Success Notification */}
      {successMsg && (
        <Animated className="p-4 bg-emerald-50 border border-emerald-200/50 text-emerald-800 rounded-sm text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>{successMsg}</span>
        </Animated>
      )}

      {/* Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
        
        {/* Left Side: Category Ledger */}
        <Animated className="lg:col-span-7 border border-brand-border rounded-md bg-[#fffbf7] p-5 shadow-xs flex flex-col gap-4">
          <h2 className="font-serif text-sm font-bold text-[#3e2724] border-b border-brand-border pb-3 flex items-center gap-2">
            <FolderTree className="w-4 h-4 text-brand-burgundy" /> Product Departments
          </h2>

          <div className="overflow-x-auto min-w-full">
            <table className="min-w-full text-xs text-[#3e2724] text-left">
              <thead>
                <tr className="border-b border-brand-border text-[9px] font-sweet tracking-wider text-brand-muted-dark">
                  <th className="py-2.5">DEPARTMENT NAME</th>
                  <th className="py-2.5">SLUG HIERARCHY</th>
                  <th className="py-2.5 text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/60">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-[#ebe5e1]/20 transition-colors">
                    <td className="py-3 font-serif font-bold text-xs text-[#3e2724]">{cat.name}</td>
                    <td className="py-3 font-mono text-[10px] text-brand-muted-dark">{cat.slug}</td>
                    <td className="py-3 text-right">
                      <button 
                        onClick={() => handleDeleteCategory(cat.id, cat.name)}
                        className="p-1.5 hover:text-brand-burgundy text-[#3e2724]/60 transition-colors"
                        title="Delete Category"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {categories.length === 0 && (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-brand-muted-dark">No departments added. Insert one to get started.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Animated>

        {/* Right Side: Add Category Form */}
        <Animated className="lg:col-span-5 border border-brand-border rounded-md bg-[#fffbf7] p-5 shadow-xs flex flex-col gap-4">
          <h2 className="font-serif text-sm font-bold text-[#3e2724] border-b border-brand-border pb-3 flex items-center gap-2">
            <Plus className="w-4 h-4 text-brand-burgundy" /> Add New Category
          </h2>

          <form onSubmit={handleCreateCategory} className="flex flex-col gap-4 text-xs">
            {formError && (
              <div className="p-3.5 bg-brand-burgundy/10 border border-brand-burgundy/25 text-brand-burgundy rounded-sm text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Name */}
            <div className="flex flex-col gap-1">
              <label htmlFor="name" className="text-[10px] font-sweet text-[#3e2724] font-bold">Category Name</label>
              <input
                type="text"
                id="name"
                value={newCatName}
                onChange={handleNameChange}
                placeholder="e.g. Co-ord Sets"
                className="bg-[#fffbf7] border border-brand-border rounded-sm py-2 px-3 focus:outline-none focus:border-brand-burgundy text-xs"
              />
            </div>

            {/* Slug */}
            <div className="flex flex-col gap-1">
              <label htmlFor="slug" className="text-[10px] font-sweet text-[#3e2724] font-bold">Slug URL (Auto-Generated)</label>
              <input
                type="text"
                id="slug"
                value={newCatSlug}
                onChange={(e) => setNewCatSlug(e.target.value)}
                placeholder="e.g. co-ords"
                className="bg-[#fffbf7] border border-brand-border rounded-sm py-2 px-3 focus:outline-none focus:border-brand-burgundy text-xs font-mono"
              />
            </div>

            <Interactive hover="scale" tap={true} className="w-full mt-2">
              <button
                type="submit"
                disabled={formSubmitting}
                className="w-full bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest py-3.5 rounded-sm font-bold flex items-center justify-center gap-1.5 shadow-sm"
              >
                {formSubmitting ? "CREATING..." : "CREATE CATEGORY"} <Plus className="w-4 h-4" />
              </button>
            </Interactive>
          </form>
        </Animated>

      </div>

    </div>
  );
}
