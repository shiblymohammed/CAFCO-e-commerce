"use client";
import Image from "next/image";
import { useState, useEffect } from "react";
import { ApiClient, ApiClientError } from "@/src/lib/api/client";

interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  featured_icon_url: string;
  collection: number;
  collection_name: string;
  display_order: number;
  is_featured: boolean;
  is_active: boolean;
  product_count: number;
  created_at: string;
}

function CategorySlideshow({ categories }: { categories: Category[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (categories.length === 0) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % categories.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [categories.length]);

  if (categories.length === 0) {
    return (
      <div className="relative h-full overflow-hidden bg-ivory flex items-center justify-center">
        <div className="text-center p-6">
          <div className="w-12 h-12 mx-auto mb-3 text-alpha/20">
            <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="12" y="12" width="40" height="40" rx="2" />
            </svg>
          </div>
          <p className="text-xs text-alpha/60 font-primary uppercase tracking-wider">
            No Categories
          </p>
        </div>
      </div>
    );
  }

  const currentCategory = categories[currentIndex];

  return (
    <a
      href={`/categories/${currentCategory.slug}`}
      className="group relative h-full overflow-hidden cursor-pointer block"
    >
      {categories.map((category, index) => (
        <div
          key={category.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${index === currentIndex ? "opacity-100" : "opacity-0"}`}
        >
          <Image
            src={category.image_url || 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=600&fit=crop'}
            alt={category.name}
            fill
            className="object-cover transition-transform duration-[800ms] ease-out group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-alpha/70 via-alpha/20 to-transparent" />
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <h3 className="text-2xl md:text-3xl font-secondary text-creme tracking-tight uppercase transition-all duration-500">
          {currentCategory.name}
        </h3>
        <p className="text-xs text-creme/70 mt-2 uppercase tracking-widest">{currentCategory.product_count} Products</p>
      </div>
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
        {categories.map((_, index) => (
          <button
            key={index}
            onClick={(e) => { e.preventDefault(); setCurrentIndex(index); }}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${index === currentIndex ? "bg-creme w-6" : "bg-creme/40"}`}
          />
        ))}
      </div>
    </a>
  );
}


function IconCategoryCard({ category, isTopRow, isBottomRow }: { category: Category; isTopRow: boolean; isBottomRow: boolean }) {
  const borderClasses = `${!isTopRow ? "border-t" : ""} ${!isBottomRow ? "border-b" : ""} border-l border-r border-alpha/10`;
  
  return (
    <a
      href={`/categories/${category.slug}`}
      className={`group flex flex-col items-center justify-center py-6 px-2 bg-transparent hover:bg-alpha/5 transition-all duration-300 ${borderClasses}`}
    >
      {category.featured_icon_url ? (
        <div className="relative w-10 h-10 text-alpha/60 group-hover:text-alpha transition-colors duration-300">
          <Image
            src={category.featured_icon_url}
            alt={category.name}
            fill
            className="object-contain"
          />
        </div>
      ) : (
        <div className="w-10 h-10 flex items-center justify-center text-alpha/60 group-hover:text-alpha transition-colors duration-300">
          <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-10 h-10">
            <rect x="12" y="12" width="40" height="40" rx="2" />
          </svg>
        </div>
      )}
      <h3 className="text-xs font-primary uppercase tracking-widest text-alpha/80 mt-3 group-hover:text-alpha transition-colors duration-300">
        {category.name}
      </h3>
    </a>
  );
}

function MobileCategoryCard({ category }: { category: Category }) {
  return (
    <a
      href={`/categories/${category.slug}`}
      className="group flex flex-col items-center justify-center py-6 px-2 bg-transparent border border-alpha/10 hover:bg-alpha/5 transition-all duration-300"
    >
      {category.featured_icon_url ? (
        <div className="relative w-10 h-10 text-alpha/60 group-hover:text-alpha transition-colors duration-300">
          <Image
            src={category.featured_icon_url}
            alt={category.name}
            fill
            className="object-contain"
          />
        </div>
      ) : (
        <div className="w-10 h-10 flex items-center justify-center text-alpha/60 group-hover:text-alpha transition-colors duration-300">
          <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-10 h-10">
            <rect x="12" y="12" width="40" height="40" rx="2" />
          </svg>
        </div>
      )}
      <h3 className="text-xs font-primary uppercase tracking-widest text-alpha/80 mt-3 group-hover:text-alpha transition-colors duration-300">
        {category.name}
      </h3>
    </a>
  );
}


export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCategories() {
      try {
        const response = await ApiClient.getCategories();
        const data = response.results || response;
        const categoriesArray = Array.isArray(data) ? data : [];
        
        // Filter only featured and active categories
        const featuredCategories = categoriesArray
          .filter(c => c.is_featured && c.is_active)
          .sort((a, b) => a.display_order - b.display_order);
        
        setCategories(featuredCategories);
      } catch (error) {
        console.error('Failed to load categories:', error);
        if (error instanceof ApiClientError) {
          console.error('API Error:', error.error.message);
        }
      } finally {
        setLoading(false);
      }
    }
    loadCategories();
  }, []);

  if (loading) {
    return (
      <section className="bg-creme py-12 md:py-20 border-t border-black/5">
        <div className="max-w-[1440px] mx-auto px-4 text-center">
          <div className="animate-slide-up mb-10 md:mb-16">
            <p className="text-xs font-primary uppercase tracking-[0.2em] text-alpha/60 mb-1.5">
              Curated Spaces
            </p>
            <h2 className="text-3xl md:text-5xl text-alpha font-secondary font-medium tracking-tight">
              Shop by Category
            </h2>
          </div>
          <p className="text-alpha/60 font-primary py-10">Loading categories...</p>
        </div>
      </section>
    );
  }

  if (categories.length === 0) {
    return (
      <section className="bg-creme py-12 md:py-20 border-t border-black/5">
        <div className="max-w-[1440px] mx-auto px-4">
          <div className="text-center mb-10 md:mb-16">
            <div className="animate-slide-up">
              <p className="text-xs font-primary uppercase tracking-[0.2em] text-alpha/60 mb-1.5">
                Curated Spaces
              </p>
              <h2 className="text-3xl md:text-5xl text-alpha font-secondary font-medium tracking-tight">
                Shop by Category
              </h2>
            </div>
          </div>

          {/* Empty State */}
          <div className="max-w-md mx-auto text-center py-10 md:py-16">
            <div className="w-16 h-16 mx-auto mb-6 text-alpha/20">
              <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="8" y="8" width="48" height="48" rx="4" />
                <path d="M8 24h48M8 40h48" />
                <path d="M24 8v48M40 8v48" />
              </svg>
            </div>
            <h3 className="text-xl md:text-2xl font-secondary text-alpha mb-3">
              Categories Coming Soon
            </h3>
            <p className="text-sm text-alpha/60 font-primary mb-6 leading-relaxed">
              We're organizing our product categories. In the meantime, explore our collections.
            </p>
            <a
              href="/collections"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-primary border-b border-alpha pb-1 hover:text-tango hover:border-tango transition-colors"
            >
              Browse Collections
              <span>→</span>
            </a>
          </div>
        </div>
      </section>
    );
  }

  const slideshowCategories = categories.slice(0, 3);
  const topRowCategories = categories.slice(0, 3);
  const bottomRowCategories = categories.slice(3, 6);

  return (
    <section className="bg-creme py-12 md:py-20 border-t border-black/5">
      <div className="max-w-[1440px] mx-auto px-4 mb-10 md:mb-16 text-center">
        <div className="animate-slide-up">
          <p className="text-xs font-primary uppercase tracking-[0.2em] text-alpha/60 mb-1.5">
            Curated Spaces
          </p>
          <h2 className="text-3xl md:text-5xl text-alpha font-secondary font-medium tracking-tight">
            Shop by Category
          </h2>
        </div>
      </div>

      {/* Mobile: Slideshow + Grid with icons */}
      <div className="md:hidden px-4">
        {/* Mobile Slideshow */}
        <div className="h-[280px] mb-4">
          <CategorySlideshow categories={slideshowCategories} />
        </div>
        {/* Mobile Icon Grid */}
        <div className="grid grid-cols-3 gap-0">
          {categories.slice(0, 6).map((category) => (
            <MobileCategoryCard key={category.id} category={category} />
          ))}
        </div>
        <div className="flex justify-center mt-8">
          <a
            href="/categories"
            className="inline-flex items-center gap-3 text-xs uppercase tracking-widest font-semibold border-b border-alpha pb-1 hover:text-tango hover:border-tango transition-colors duration-300"
          >
            View All Categories
            <span>→</span>
          </a>
        </div>
      </div>

      {/* Desktop: Slideshow left + Icon grid right */}
      <div className="hidden md:block">
        <div className="w-full">
          <div className="grid grid-cols-12 gap-0" style={{ height: "400px" }}>
            {/* Left: Slideshow */}
            <div className="col-span-4">
              <CategorySlideshow categories={slideshowCategories} />
            </div>
            {/* Right: Icon grid */}
            <div className="col-span-8 grid grid-cols-3 grid-rows-2">
              {topRowCategories.map((category) => (
                <IconCategoryCard key={category.id} category={category} isTopRow={true} isBottomRow={false} />
              ))}
              {bottomRowCategories.map((category) => (
                <IconCategoryCard key={category.id} category={category} isTopRow={false} isBottomRow={true} />
              ))}
            </div>
          </div>
        </div>
        <div className="flex justify-center mt-12">
          <a
            href="/categories"
            className="inline-flex items-center gap-3 text-xs uppercase tracking-widest font-semibold border-b border-alpha pb-1 hover:text-tango hover:border-tango transition-colors duration-300"
          >
            View All Categories
            <span>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
