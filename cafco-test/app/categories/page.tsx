"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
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

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadCategories() {
      try {
        setLoading(true);
        const response = await ApiClient.getCategories();
        const data = response.results || response;
        const categoriesArray = Array.isArray(data) ? data : [];
        
        // Show only active categories, sorted by display order
        const activeCategories = categoriesArray
          .filter(c => c.is_active)
          .sort((a, b) => a.display_order - b.display_order);
        
        setCategories(activeCategories);
        setError(null);
      } catch (err) {
        console.error('Failed to load categories:', err);
        if (err instanceof ApiClientError) {
          setError(err.error.message);
        } else {
          setError('Failed to load categories. Please try again later.');
        }
      } finally {
        setLoading(false);
      }
    }

    loadCategories();
  }, []);

  const featuredCategories = categories.filter(c => c.is_featured);
  const otherCategories = categories.filter(c => !c.is_featured);

  if (loading) {
    return (
      <main className="pt-20 bg-creme min-h-screen">
        <div className="max-w-[1440px] mx-auto px-4 py-20 text-center">
          <p className="text-alpha/60 font-primary">Loading categories...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="pt-20 bg-creme min-h-screen">
        <div className="max-w-[1440px] mx-auto px-4 py-20 text-center">
          <p className="text-red-600 font-primary mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="text-xs uppercase tracking-widest font-primary border-b border-alpha pb-1 hover:text-tango hover:border-tango transition-colors"
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  if (categories.length === 0) {
    return (
      <main className="pt-20 bg-creme min-h-screen">
        {/* Hero Section */}
        <section className="py-12 md:py-20 border-b border-black/5">
          <div className="max-w-[1440px] mx-auto px-4 text-center">
            <p className="text-xs font-primary uppercase tracking-[0.2em] text-alpha/60 mb-1.5">
              Curated Spaces
            </p>
            <h1 className="text-3xl md:text-5xl font-secondary text-alpha font-medium tracking-tight mb-4">
              Shop by Category
            </h1>
            <p className="text-sm md:text-base text-alpha/70 font-primary leading-relaxed max-w-lg mx-auto">
              Explore our thoughtfully organized categories to find exactly what you need for your space.
            </p>
          </div>
        </section>

        {/* Empty State */}
        <section className="py-20 md:py-32">
          <div className="max-w-[1440px] mx-auto px-4">
            <div className="max-w-md mx-auto text-center">
              <div className="w-20 h-20 mx-auto mb-6 text-alpha/20">
                <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="8" y="8" width="48" height="48" rx="4" />
                  <path d="M8 24h48M8 40h48" />
                  <path d="M24 8v48M40 8v48" />
                </svg>
              </div>
              <h2 className="text-2xl md:text-3xl font-secondary text-alpha mb-3">
                No Categories Yet
              </h2>
              <p className="text-sm text-alpha/60 font-primary mb-8 leading-relaxed">
                We're currently organizing our product categories. Check back soon to explore our curated collections.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/collections"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-alpha text-creme text-xs uppercase tracking-widest font-primary hover:bg-alpha/90 transition-colors"
                >
                  Browse Collections
                </Link>
                <Link
                  href="/"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-alpha/30 text-alpha text-xs uppercase tracking-widest font-primary hover:bg-alpha/5 transition-colors"
                >
                  Back to Home
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="pt-20 bg-creme min-h-screen">
      {/* Hero Section */}
      <section className="py-12 md:py-20 border-b border-black/5">
        <div className="max-w-[1440px] mx-auto px-4 text-center">
          <p className="text-xs font-primary uppercase tracking-[0.2em] text-alpha/60 mb-1.5">
            Curated Spaces
          </p>
          <h1 className="text-3xl md:text-5xl font-secondary text-alpha font-medium tracking-tight mb-4">
            Shop by Category
          </h1>
          <p className="text-sm md:text-base text-alpha/70 font-primary leading-relaxed max-w-lg mx-auto">
            Explore our thoughtfully organized categories to find exactly what you need for your space.
          </p>
        </div>
      </section>

      {/* Featured Categories */}
      {featuredCategories.length > 0 && (
        <section className="py-12 md:py-16">
          <div className="max-w-[1440px] mx-auto px-4">
            <div className="text-center mb-10 md:mb-14">
              <p className="text-xs font-primary uppercase tracking-[0.2em] text-alpha/60 mb-1.5">
                Popular Choices
              </p>
              <h2 className="text-2xl md:text-4xl font-secondary text-alpha font-medium tracking-tight">
                Featured Categories
              </h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {featuredCategories.map((category) => (
                <CategoryCard key={category.id} category={category} featured />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* All Categories */}
      <section className="py-12 md:py-16 border-t border-black/5">
        <div className="max-w-[1440px] mx-auto px-4">
          <div className="text-center mb-10 md:mb-14">
            <p className="text-xs font-primary uppercase tracking-[0.2em] text-alpha/60 mb-1.5">
              Complete Selection
            </p>
            <h2 className="text-2xl md:text-4xl font-secondary text-alpha font-medium tracking-tight">
              All Categories
            </h2>
          </div>

          {otherCategories.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {otherCategories.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          ) : featuredCategories.length > 0 ? (
            <p className="text-center text-alpha/60 font-primary">All categories are featured above.</p>
          ) : null}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-14 md:py-20 bg-alpha">
        <div className="max-w-[1440px] mx-auto px-4">
          <div className="max-w-xl mx-auto text-center">
            <p className="text-xs font-primary uppercase tracking-[0.2em] text-creme/50 mb-1.5">
              Need Guidance?
            </p>
            <h3 className="text-2xl md:text-4xl font-secondary text-creme font-medium tracking-tight mb-3">
              Let Us Help You Choose
            </h3>
            <p className="text-sm text-creme/60 font-primary mb-8 max-w-md mx-auto">
              Our design experts can guide you through our categories and help you find the perfect pieces.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-creme text-alpha text-xs uppercase tracking-widest font-primary hover:bg-creme/90 transition-colors"
              >
                Contact Us
              </Link>
              <Link
                href="/collections"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-creme/30 text-creme text-xs uppercase tracking-widest font-primary hover:bg-creme/10 transition-colors"
              >
                Browse Collections
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function CategoryCard({ category, featured = false }: { category: Category; featured?: boolean }) {
  return (
    <Link
      href={`/categories/${category.slug}`}
      className="group block"
    >
      <div className="relative aspect-[4/5] overflow-hidden mb-4 bg-ivory">
        {category.image_url ? (
          <Image
            src={category.image_url}
            alt={category.name}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 text-alpha/20">
              <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="12" y="12" width="40" height="40" rx="2" />
              </svg>
            </div>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-alpha/70 via-alpha/20 to-transparent" />
        
        {/* Overlay Content */}
        <div className="absolute inset-x-0 bottom-0 p-5">
          <h3 className="text-xl md:text-2xl font-secondary text-creme tracking-tight mb-1">
            {category.name}
          </h3>
          <span className="text-[0.65rem] text-creme/60 font-primary uppercase tracking-wider">
            {category.product_count} Products
          </span>
        </div>

        {featured && (
          <span className="absolute top-4 left-4 px-3 py-1 bg-alpha text-creme text-[10px] uppercase tracking-wider font-primary">
            Featured
          </span>
        )}
      </div>
      
      <p className="text-sm text-alpha/70 font-primary leading-relaxed mb-2 line-clamp-2">
        {category.description}
      </p>
      
      <span className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-primary text-alpha/80 group-hover:text-tango transition-colors duration-300">
        Browse {category.name}
        <svg
          className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-1"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </span>
    </Link>
  );
}
