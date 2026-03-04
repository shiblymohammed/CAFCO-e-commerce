"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ApiClient, ApiClientError } from "@/src/lib/api/client";

interface Collection {
  id: number;
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  image_url: string;
  display_order: number;
  is_featured: boolean;
  is_active: boolean;
  product_count: number;
  created_at: string;
}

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

interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  dimensions: {
    length?: number;
    width?: number;
    height?: number;
    unit?: string;
  };
  colors: string[];
  materials: string[];
  collection: number;
  collection_name: string;
  collection_slug: string;
  category: number;
  category_name: string;
  category_slug: string;
  brand: number | null;
  brand_name: string | null;
  brand_slug: string | null;
  images: Array<{
    url: string;
    alt?: string;
    order?: number;
  }>;
  is_bestseller: boolean;
  is_hot_selling: boolean;
  is_in_stock: boolean;
  created_at: string;
}
import { FilterBar } from "@/src/components/ui/FilterBar";
import { Pagination } from "@/src/components/ui/Pagination";
import {
  ProductCard,
  ProductCardImage,
  ProductCardImageContainer,
  ProductCardTitle,
  ProductCardMeta,
  ProductCardWishlist,
  ProductCardQuickAdd,
  ProductCardBadge,
} from "@/src/components/ui/ProductCard";

export default function CollectionProductsPage() {
  const params = useParams();
  const slug = params.slug as string;
  
  const [collection, setCollection] = useState<Collection | null>(null);
  const [allCollections, setAllCollections] = useState<Collection[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter states
  const [sortBy, setSortBy] = useState("featured");
  const [priceRange, setPriceRange] = useState("all");
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 12;

  // Load collection and products
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        // Fetch all collections and find the one with matching slug
        const collectionsResponse = await ApiClient.getCollections();
        const collectionsData = collectionsResponse.results || collectionsResponse;
        const allCollectionsArray = Array.isArray(collectionsData) ? collectionsData : [];
        
        const collectionData = allCollectionsArray.find((c: Collection) => c.slug === slug);
        
        if (!collectionData) {
          setError('Collection not found');
          setLoading(false);
          return;
        }
        setCollection(collectionData);

        // Fetch categories for this collection using collection ID
        const categoriesResponse = await ApiClient.getCategories(collectionData.id.toString());
        const categoriesData = categoriesResponse.results || categoriesResponse;
        const categoriesArray = Array.isArray(categoriesData) ? categoriesData : [];
        setCategories(categoriesArray.filter((c: Category) => c.is_active));

        // Fetch products for this collection using collection ID
        const productsResponse = await ApiClient.getProducts({ collection: collectionData.id.toString() });
        const productsData = productsResponse.results || productsResponse;
        setProducts(Array.isArray(productsData) ? productsData : []);

        // Set all collections for "related collections" section
        setAllCollections(allCollectionsArray.filter((c: Collection) => c.is_active));
      } catch (err) {
        console.error('Failed to load data:', err);
        if (err instanceof ApiClientError) {
          setError(err.error.message);
        } else {
          setError('Failed to load collection data');
        }
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [slug]);

  // Extract unique colors and materials from products
  const availableColors = useMemo(() => {
    const colors = new Set<string>();
    products.forEach(p => p.colors.forEach(c => colors.add(c)));
    return Array.from(colors);
  }, [products]);

  const availableMaterials = useMemo(() => {
    const materials = new Set<string>();
    products.forEach(p => p.materials.forEach(m => materials.add(m)));
    return Array.from(materials);
  }, [products]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let filtered = [...products];

    // Color filter
    if (selectedColors.length > 0) {
      filtered = filtered.filter(p =>
        p.colors.some(c => selectedColors.includes(c))
      );
    }

    // Material filter
    if (selectedMaterials.length > 0) {
      filtered = filtered.filter(p =>
        p.materials.some(m => selectedMaterials.includes(m))
      );
    }

    // Sort
    switch (sortBy) {
      case "newest":
        filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
      case "best-selling":
        filtered = filtered.filter(p => p.is_hot_selling).concat(filtered.filter(p => !p.is_hot_selling));
        break;
      default:
        // Featured - keep original order
        break;
    }

    return filtered;
  }, [products, sortBy, selectedColors, selectedMaterials]);

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * productsPerPage;
    return filteredProducts.slice(start, start + productsPerPage);
  }, [filteredProducts, currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 500, behavior: "smooth" });
  };

  const handleClearFilters = () => {
    setSortBy("featured");
    setPriceRange("all");
    setSelectedColors([]);
    setSelectedMaterials([]);
    setCurrentPage(1);
  };

  if (loading) {
    return (
      <main className="pt-20 bg-creme min-h-screen">
        <div className="max-w-[1440px] mx-auto px-4 py-20 text-center">
          <p className="text-alpha/60 font-primary">Loading collection...</p>
        </div>
      </main>
    );
  }

  if (error || !collection) {
    return (
      <main className="pt-20 bg-creme min-h-screen">
        <div className="max-w-[1440px] mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-secondary text-alpha mb-3">Collection Not Found</h1>
          <p className="text-alpha/60 mb-6">{error || "The collection you're looking for doesn't exist."}</p>
          <Link href="/collections" className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-primary border-b border-alpha pb-1 hover:text-tango hover:border-tango transition-colors">
            Browse All Collections
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="pt-20 bg-creme min-h-screen pb-20">
      {/* Hero Section */}
      <section className="relative h-[40vh] md:h-[50vh] overflow-hidden">
        <Image
          src={collection.image_url}
          alt={collection.name}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-alpha/80 via-alpha/40 to-alpha/20" />
        <div className="absolute inset-0 flex items-end">
          <div className="max-w-[1440px] mx-auto px-4 pb-10 md:pb-14 w-full">
            <nav className="flex items-center gap-2 text-xs text-creme/70 mb-3">
              <Link href="/" className="hover:text-creme transition-colors">Home</Link>
              <span>/</span>
              <Link href="/collections" className="hover:text-creme transition-colors">Collections</Link>
              <span>/</span>
              <span className="text-creme">{collection.name}</span>
            </nav>
            <span className="text-xs font-primary uppercase tracking-[0.2em] text-creme/70 mb-1 block">
              {collection.subtitle}
            </span>
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-secondary text-creme leading-[0.95] tracking-tight mb-3">
              {collection.name}
            </h1>
            <p className="text-sm text-creme/80 font-primary max-w-lg leading-relaxed">
              {collection.description}
            </p>
          </div>
        </div>
      </section>

      {/* Collection Story */}
      <section className="py-10 md:py-14 border-b border-alpha/10">
        <div className="max-w-[1440px] mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-xs font-primary uppercase tracking-[0.2em] text-alpha/60 mb-2">
              The Collection
            </p>
            <p className="text-base md:text-lg text-alpha/80 font-primary leading-relaxed">
              Each piece in this collection has been thoughtfully selected to embody the essence of {collection.name.toLowerCase()}. 
              Discover furniture and decor that transforms your space into a sanctuary of style and comfort.
            </p>
          </div>
        </div>
      </section>

      {/* Categories in this Collection */}
      {categories.length > 0 && (
        <section className="py-10 md:py-14 border-b border-alpha/10">
          <div className="max-w-[1440px] mx-auto px-4">
            <div className="text-center mb-8 md:mb-10">
              <p className="text-xs font-primary uppercase tracking-[0.2em] text-alpha/60 mb-1.5">
                Shop by Type
              </p>
              <h2 className="text-2xl md:text-3xl font-secondary text-alpha font-medium tracking-tight">
                Categories in {collection.name}
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/categories/${category.slug}`}
                  className="group block"
                >
                  <div className="relative aspect-square overflow-hidden mb-3 bg-ivory">
                    {category.image_url ? (
                      <Image
                        src={category.image_url}
                        alt={category.name}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : category.featured_icon_url ? (
                      <div className="absolute inset-0 flex items-center justify-center p-8">
                        <Image
                          src={category.featured_icon_url}
                          alt={category.name}
                          fill
                          className="object-contain opacity-60 group-hover:opacity-100 transition-opacity"
                        />
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-16 h-16 text-alpha/20">
                          <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <rect x="12" y="12" width="40" height="40" rx="2" />
                          </svg>
                        </div>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-alpha/60 via-alpha/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <h3 className="text-sm md:text-base font-secondary text-alpha tracking-tight mb-1 group-hover:text-tango transition-colors">
                    {category.name}
                  </h3>
                  <span className="text-xs text-alpha/60 font-primary">
                    {category.product_count} Products
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Results Count */}
      <section className="py-5 md:py-6 border-b border-alpha/10">
        <div className="max-w-[1440px] mx-auto px-4">
          <p className="text-sm text-alpha/60 font-primary">
            <span className="text-alpha font-medium">{filteredProducts.length}</span> pieces in this collection
          </p>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-6 md:py-10">
        <div className="max-w-[1440px] mx-auto px-4">
          {paginatedProducts.length > 0 ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">
                {paginatedProducts.map((product) => (
                  <ProductItem key={product.id} product={product} />
                ))}
              </div>
              {totalPages > 1 && (
                <div className="mt-10 md:mt-14">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-14">
              <p className="text-alpha/60 font-primary mb-4">No products match your filters.</p>
              <button
                onClick={handleClearFilters}
                className="text-xs uppercase tracking-widest font-primary border-b border-alpha pb-1 hover:text-tango hover:border-tango transition-colors"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Related Collections */}
      <section className="py-10 md:py-14 bg-ivory border-t border-alpha/10">
        <div className="max-w-[1440px] mx-auto px-4">
          <div className="text-center mb-8 md:mb-10">
            <p className="text-xs font-primary uppercase tracking-[0.2em] text-alpha/60 mb-1.5">
              Explore More
            </p>
            <h2 className="text-2xl md:text-3xl font-secondary text-alpha font-medium tracking-tight">
              Other Collections
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
            {allCollections
              .filter(c => c.slug !== collection.slug)
              .slice(0, 3)
              .map(c => (
                <Link
                  key={c.id}
                  href={`/collections/${c.slug}`}
                  className="group relative aspect-[4/3] overflow-hidden"
                >
                  <Image
                    src={c.image_url}
                    alt={c.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-alpha/70 via-alpha/20 to-transparent" />
                  <div className="absolute inset-0 flex items-end p-4 md:p-5">
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-creme/70 mb-1">{c.subtitle}</p>
                      <h3 className="text-lg md:text-xl font-secondary text-creme group-hover:text-creme/90 transition-colors">
                        {c.name}
                      </h3>
                    </div>
                  </div>
                </Link>
              ))}
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <FilterBar
        colors={availableColors}
        materials={availableMaterials}
        onSortChange={setSortBy}
        onPriceChange={setPriceRange}
        onColorChange={setSelectedColors}
        onMaterialChange={setSelectedMaterials}
        onClearFilters={handleClearFilters}
      />
    </main>
  );
}

function ProductItem({ product }: { product: Product }) {
  const mainImage = product.images && product.images.length > 0 
    ? product.images[0].url 
    : '/placeholder-product.jpg';

  return (
    <ProductCard href={`/product/${product.slug}`}>
      <ProductCardImageContainer>
        <ProductCardWishlist product={product} />
        {product.is_bestseller && <ProductCardBadge variant="gold">Bestseller</ProductCardBadge>}
        {product.is_hot_selling && <ProductCardBadge variant="sale">Hot</ProductCardBadge>}
        <ProductCardImage src={mainImage} alt={product.name} />
        <ProductCardQuickAdd product={product} />
      </ProductCardImageContainer>
      <div className="flex flex-col items-start px-1 md:px-2 pt-2 md:pt-4 pb-2">
        <ProductCardTitle>{product.name}</ProductCardTitle>
        <ProductCardMeta collection={product.collection_name} category={product.category_name} />
        {!product.is_in_stock && (
          <span className="text-xs text-red-600 font-primary mt-1">Out of Stock</span>
        )}
      </div>
    </ProductCard>
  );
}
