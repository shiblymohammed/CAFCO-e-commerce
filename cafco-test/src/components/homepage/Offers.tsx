"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { ApiClient } from "@/src/lib/api";
import { Tag } from "lucide-react";

interface Offer {
  id: number;
  name: string;
  description: string;
  image_url: string;
  discount_percentage: string;
  apply_to: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  is_featured: boolean;
  applicable_items_display?: string;
  days_left?: number;
}

function StackedCards({ offers }: { offers: Offer[] }) {
  const [cards, setCards] = useState(offers);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    setCards(offers);
  }, [offers]);

  const handleDragStart = (e: React.TouchEvent | React.MouseEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    setDragStart({ x: clientX, y: clientY });
    setIsDragging(true);
  };

  const handleDragMove = (e: React.TouchEvent | React.MouseEvent) => {
    if (!dragStart) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    setDragOffset({
      x: clientX - dragStart.x,
      y: clientY - dragStart.y,
    });
  };

  const handleDragEnd = () => {
    if (Math.abs(dragOffset.x) > 100 || Math.abs(dragOffset.y) > 100) {
      // Move top card to bottom
      setCards((prev) => [...prev.slice(1), prev[0]]);
    }
    setDragStart(null);
    setDragOffset({ x: 0, y: 0 });
    setIsDragging(false);
  };

  const handleNext = () => {
    setCards((prev) => [...prev.slice(1), prev[0]]);
  };

  if (cards.length === 0) return null;

  return (
    <div className="relative">
      {/* Stack container */}
      <div className="relative h-[480px] mx-auto max-w-sm">
        {cards.map((offer, index) => {
          const isTop = index === 0;
          const scale = 1 - index * 0.05;
          const yOffset = index * 12;
          const opacity = 1 - index * 0.2;

          return (
            <div
              key={offer.id}
              className="absolute inset-0 transition-all duration-300 ease-out"
              style={{
                transform: isTop && isDragging
                  ? `translate(${dragOffset.x}px, ${dragOffset.y}px) scale(${scale}) translateY(${yOffset}px)`
                  : `scale(${scale}) translateY(${yOffset}px)`,
                opacity: index < 3 ? opacity : 0,
                zIndex: cards.length - index,
                pointerEvents: isTop ? 'auto' : 'none',
              }}
              onTouchStart={isTop ? handleDragStart : undefined}
              onTouchMove={isTop ? handleDragMove : undefined}
              onTouchEnd={isTop ? handleDragEnd : undefined}
              onMouseDown={isTop ? handleDragStart : undefined}
              onMouseMove={isTop && isDragging ? handleDragMove : undefined}
              onMouseUp={isTop ? handleDragEnd : undefined}
              onMouseLeave={isTop ? handleDragEnd : undefined}
            >
              <a
                href={`/offers/${offer.id}`}
                className="block h-full bg-white shadow-xl overflow-hidden"
                onClick={(e) => isDragging && e.preventDefault()}
              >
                {/* Image */}
                {offer.image_url ? (
                  <div className="relative w-full h-48 overflow-hidden">
                    <Image
                      src={offer.image_url}
                      alt={offer.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 400px"
                    />
                  </div>
                ) : (
                  <div className="w-full h-48 bg-gradient-to-r from-[#8B4513] to-[#A0522D]" />
                )}

                {/* Content */}
                <div className="p-6 flex flex-col items-center text-center">
                  <h3 className="text-2xl font-semibold text-[#2C3E50] tracking-tight mb-1">
                    {offer.discount_percentage}% OFF
                  </h3>
                  <p className="text-base font-medium text-[#2C3E50] mb-3 uppercase tracking-wide">
                    {offer.name}
                  </p>
                  <p className="text-sm text-gray-500 leading-relaxed mb-6 line-clamp-2">
                    {offer.description}
                  </p>

                  {/* Button */}
                  <button className="px-8 py-3 bg-[#1a2332] text-white text-sm font-medium uppercase tracking-wider hover:bg-[#2C3E50] transition-colors duration-300">
                    SHOP NOW
                  </button>
                </div>
              </a>
            </div>
          );
        })}
      </div>

      {/* Navigation dots */}
      <div className="flex justify-center gap-2 mt-6">
        {offers.map((offer) => (
          <button
            key={offer.id}
            onClick={handleNext}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${cards[0].id === offer.id ? 'bg-[#1a2332] w-6' : 'bg-gray-300'
              }`}
            aria-label={`Go to offer ${offer.id}`}
          />
        ))}
      </div>

      {/* Swipe hint */}
      <p className="text-center text-xs text-gray-400 mt-4">
        Swipe or drag to see more offers
      </p>
    </div>
  );
}

export default function Offers() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    async function fetchOffers() {
      try {
        const data = await ApiClient.getOffers();
        // Handle paginated response
        const offersArray = Array.isArray(data) ? data : (data?.results || []);
        // Filter for featured offers only (max 4)
        const featuredOffers = offersArray.filter((offer: Offer) => offer.is_featured).slice(0, 4);
        setOffers(featuredOffers);
      } catch (error) {
        console.error("Error fetching offers:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchOffers();
  }, []);

  if (!mounted || loading) {
    return (
      <section className="py-20 md:py-28 bg-creme">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-[0.65rem] font-primary uppercase tracking-[0.3em] text-gold mb-4">
              Exclusive Benefits
            </p>
            <h2 className="text-4xl sm:text-5xl text-alpha font-secondary tracking-tight">
              Special Offers
            </h2>
          </div>
          <div className="text-center py-12">
            <div className="animate-pulse text-alpha/40">Loading offers...</div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 md:py-28 bg-creme">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-14">
          <p className="text-[0.65rem] font-primary uppercase tracking-[0.3em] text-gold mb-4">
            Exclusive Benefits
          </p>
          <h2 className="text-4xl sm:text-5xl text-alpha font-secondary tracking-tight">
            Special Offers
          </h2>
        </div>

        {offers.length === 0 ? (
          /* Empty State */
          <div className="text-center py-16 bg-white max-w-2xl mx-auto">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-alpha/5 flex items-center justify-center">
              <Tag className="w-10 h-10 text-alpha/30" />
            </div>
            <h3 className="text-2xl font-secondary text-alpha mb-3">
              No Featured Offers Yet
            </h3>
            <p className="text-alpha/60 mb-8 px-4">
              We're working on bringing you exclusive deals. Check back soon for amazing offers on quality furniture!
            </p>
            <a
              href="/products"
              className="inline-flex items-center gap-3 px-8 py-4 bg-alpha text-ivory text-sm font-medium uppercase tracking-wider hover:bg-[#8B4513] transition-colors duration-300"
            >
              Browse Products
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </a>
          </div>
        ) : (
          <>
            {/* Mobile: Stacked Cards */}
            {isMobile ? (
              <StackedCards offers={offers} />
            ) : (
              /* Desktop: Grid */
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {offers.map((offer) => (
              <a
                key={offer.id}
                href={`/offers/${offer.id}`}
                className="group relative flex flex-col bg-white overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 ease-out"
              >
                {/* Image */}
                {offer.image_url ? (
                  <div className="relative w-full aspect-[4/3] overflow-hidden">
                    <Image
                      src={offer.image_url}
                      alt={offer.name}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                      sizes="(max-width: 1024px) 50vw, 25vw"
                    />
                  </div>
                ) : (
                  <div className="w-full aspect-[4/3] bg-gradient-to-r from-[#8B4513] to-[#A0522D]" />
                )}

                {/* Content */}
                <div className="flex-1 p-8 flex flex-col items-center text-center bg-white">
                  <h3 className="text-3xl sm:text-4xl font-semibold text-[#2C3E50] tracking-tight mb-2">
                    {offer.discount_percentage}% OFF
                  </h3>
                  <p className="text-lg sm:text-xl font-medium text-[#2C3E50] mb-4 uppercase tracking-wide">
                    {offer.name}
                  </p>
                  <p className="text-sm text-gray-500 leading-relaxed mb-8 line-clamp-3">
                    {offer.description}
                  </p>

                  {/* Button */}
                  <button className="mt-auto px-10 py-4 bg-[#1a2332] text-white text-sm font-medium uppercase tracking-wider hover:bg-[#2C3E50] hover:scale-105 hover:shadow-xl transition-all duration-300 ease-out">
                    SHOP NOW
                  </button>
                </div>
              </a>
                ))}
              </div>
            )}

            {/* Bottom CTA */}
            <div className="mt-14 text-center">
              <a
                href="/offers"
                className="inline-flex items-center gap-4 px-8 py-4 border border-alpha/20 text-xs font-primary uppercase tracking-[0.15em] text-alpha hover:bg-alpha hover:text-ivory hover:border-alpha transition-all duration-300"
              >
                View All Offers
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </a>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
