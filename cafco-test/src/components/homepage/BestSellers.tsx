"use client";
import { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { FreeMode, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/pagination";
import { ApiClient, ApiClientError } from "@/src/lib/api/client";
import type { Product } from "@/src/contexts/CartContext";

import {
  ProductCard,
  ProductCardImageContainer,
  ProductCardImage,
  ProductCardTitle,
  ProductCardDescription,
  ProductCardMeta,
  ProductCardBadge,
  ProductCardWishlist,
  ProductCardQuickAdd,
} from "@/src/components/ui/ProductCard";

function ProductCardItem({ product }: { product: Product }) {
  const mainImage = product.images && product.images.length > 0 
    ? product.images[0].url 
    : 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=800&fit=crop';

  return (
    <ProductCard href={`/product/${product.slug}`}>
      <ProductCardImageContainer>
        <ProductCardWishlist product={product} />
        <ProductCardImage src={mainImage} alt={product.name} />
        <ProductCardQuickAdd product={product} />
        {product.is_bestseller && (
          <ProductCardBadge variant="gold">Bestseller</ProductCardBadge>
        )}
        {product.is_hot_selling && (
          <ProductCardBadge variant="sale">Hot</ProductCardBadge>
        )}
        {!product.is_in_stock && (
          <ProductCardBadge variant="limited">Out of Stock</ProductCardBadge>
        )}
      </ProductCardImageContainer>
      
      <div className="flex flex-col items-start text-left">
        <ProductCardTitle>{product.name}</ProductCardTitle>
        <ProductCardMeta
          collection={product.collection_name}
          category={product.category_name}
        />
        <ProductCardDescription className="opacity-70">
          {product.description.length > 60 
            ? `${product.description.substring(0, 60)}...` 
            : product.description}
        </ProductCardDescription>
      </div>
    </ProductCard>
  );
}

export default function BestSellers() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadBestsellers() {
      try {
        const response = await ApiClient.getProducts({ is_bestseller: "true", page_size: "12" });
        const data = response.results || response;
        setProducts(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Failed to load bestsellers:', error);
        if (error instanceof ApiClientError) {
          console.error('API Error:', error.error.message);
        }
      } finally {
        setLoading(false);
      }
    }
    loadBestsellers();
  }, []);

  if (loading) {
    return (
      <section className="bg-creme py-6 md:py-8 overflow-hidden border-t border-border-light/30">
        <div className="text-center py-20">
          <p className="text-alpha/60 font-primary">Loading bestsellers...</p>
        </div>
      </section>
    );
  }

  if (products.length === 0) {
    return (
      <section className="bg-creme py-6 md:py-8 overflow-hidden border-t border-border-light/30">
        {/* Editorial Header */}
        <div className="flex items-center justify-center px-4 md:px-6 max-w-[1440px] mx-auto mb-10 md:mb-16">
          <div className="animate-slide-up text-center">
            <span className="block text-xs font-primary uppercase tracking-[0.25em] text-alpha/60 mb-1.5">
              Shop The Icons
            </span>
            <h2 className="text-3xl md:text-5xl font-secondary text-alpha tracking-tight">
              Best Sellers
            </h2>
          </div>
        </div>

        {/* Empty State */}
        <div className="max-w-md mx-auto text-center py-10 md:py-16 px-4">
          <div className="w-16 h-16 mx-auto mb-6 text-alpha/20">
            <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="8" y="8" width="48" height="48" rx="4" />
              <path d="M32 24v16M24 32h16" />
            </svg>
          </div>
          <h3 className="text-xl md:text-2xl font-secondary text-alpha mb-3">
            No Bestsellers Yet
          </h3>
          <p className="text-sm text-alpha/60 font-primary mb-6 leading-relaxed">
            We're curating our bestselling products. Check back soon or explore our collections.
          </p>
          <a
            href="/collections"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-primary border-b border-alpha pb-1 hover:text-tango hover:border-tango transition-colors"
          >
            Browse Collections
            <span>→</span>
          </a>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-creme py-6 md:py-8 overflow-hidden border-t border-border-light/30">
        
      {/* Editorial Header */}
      <div className="flex items-center justify-center px-4 md:px-6 max-w-[1440px] mx-auto mb-10 md:mb-16">
        <div className="animate-slide-up text-center">
          <span className="block text-xs font-primary uppercase tracking-[0.25em] text-alpha/60 mb-1.5">
             Shop The Icons
          </span>
          <h2 className="text-3xl md:text-5xl font-secondary text-alpha tracking-tight">
            Best Sellers
          </h2>
        </div>
      </div>

      {/* Products Swiper */}
      <div className="pl-4 md:pl-8 animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <Swiper
          modules={[FreeMode, Pagination]}
          spaceBetween={4}
          slidesPerView={1.6}
          speed={600}
          freeMode={{ enabled: true, sticky: false, momentumRatio: 0.5 }}
          grabCursor={true}
          breakpoints={{
            480: { slidesPerView: 2.1, spaceBetween: 4 },
            640: { slidesPerView: 2.5, spaceBetween: 5 },
            768: { slidesPerView: 3.2, spaceBetween: 5 },
            1024: { slidesPerView: 4.2, spaceBetween: 6 },
            1280: { slidesPerView: 5.2, spaceBetween: 6 },
          }}
          className="best-sellers-swiper !overflow-visible"
        >
          {products.map((product) => (
            <SwiperSlide key={product.id} className="!h-auto transition-opacity duration-500 hover:z-10">
              <ProductCardItem product={product} />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}
