import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiClient } from "@/src/lib/api";
import { Tag, Calendar, Package, ArrowLeft } from "lucide-react";
import Image from "next/image";

interface OfferDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: OfferDetailPageProps) {
  const { id } = await params;
  
  try {
    const offer = await ApiClient.getOfferById(id);
    
    return {
      title: `${offer.name} - Special Offer | CAFCO Home`,
      description: offer.description,
    };
  } catch (error) {
    return {
      title: "Offer Not Found - CAFCO Home",
      description: "The offer you're looking for could not be found.",
    };
  }
}

async function getOfferWithProducts(id: string) {
  try {
    const offer = await ApiClient.getOfferById(id);
    
    // Check if offer is valid
    const now = new Date();
    const endDate = new Date(offer.end_date);
    if (!offer.is_active || endDate < now) {
      return null;
    }
    
    // Use applicable_products from the API response
    const products = offer.applicable_products || [];
    
    return { offer, products };
  } catch (error) {
    console.error("Error fetching offer:", error);
    return null;
  }
}

export default async function OfferDetailPage({ params }: OfferDetailPageProps) {
  const { id } = await params;
  const data = await getOfferWithProducts(id);

  if (!data) {
    notFound();
  }

  const { offer, products } = data;

  const daysLeft = Math.ceil(
    (new Date(offer.end_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="min-h-screen bg-creme">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#8B4513] to-[#A0522D] py-12 md:py-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back Button */}
          <Link 
            href="/offers"
            className="inline-flex items-center gap-2 text-ivory/80 hover:text-ivory mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm uppercase tracking-wider">Back to Offers</span>
          </Link>
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="flex-1">
              <div className="inline-block bg-ivory/20 text-ivory px-4 py-2 rounded-full text-sm font-medium mb-4 uppercase tracking-wider">
                {offer.apply_to} Offer
              </div>
              <h1 className="text-4xl md:text-6xl font-secondary text-ivory mb-4">
                {offer.name}
              </h1>
              <p className="text-ivory/90 text-lg max-w-2xl leading-relaxed">
                {offer.description}
              </p>
            </div>
            
            <div className="bg-ivory rounded-2xl p-10 shadow-2xl text-center min-w-[220px]">
              <div className="text-7xl font-bold text-[#8B4513] mb-2">
                {offer.discount_percentage}%
              </div>
              <div className="text-alpha/60 font-semibold text-xl uppercase tracking-wider">OFF</div>
            </div>
          </div>
        </div>
      </div>

      {/* Offer Info Bar */}
      <div className="bg-white border-b border-alpha/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-wrap items-center gap-8 text-sm">
            {/* Applicable Items */}
            {offer.applicable_items_display && (
              <div className="flex items-start gap-3">
                <Tag className="w-5 h-5 text-[#8B4513] flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-alpha/50 text-xs uppercase tracking-wider mb-1">Applies to</div>
                  <div className="text-alpha font-medium">{offer.applicable_items_display}</div>
                </div>
              </div>
            )}
            
            {/* Valid Until */}
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-[#8B4513] flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-alpha/50 text-xs uppercase tracking-wider mb-1">Valid Until</div>
                <div className="text-alpha font-medium">
                  {new Date(offer.end_date).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </div>
              </div>
            </div>
            
            {/* Days Left */}
            {daysLeft > 0 && (
              <div className="flex items-start gap-3">
                <Tag className="w-5 h-5 text-[#8B4513] flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-alpha/50 text-xs uppercase tracking-wider mb-1">Time Left</div>
                  <div className="text-[#8B4513] font-bold">
                    {daysLeft} {daysLeft === 1 ? "day" : "days"}
                  </div>
                </div>
              </div>
            )}
            
            {/* Products Count */}
            <div className="flex items-start gap-3">
              <Package className="w-5 h-5 text-[#8B4513] flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-alpha/50 text-xs uppercase tracking-wider mb-1">Products</div>
                <div className="text-alpha font-medium">{products.length} available</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Products Section */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-12 text-center">
          <h2 className="text-4xl font-secondary text-alpha mb-3">
            Products with {offer.discount_percentage}% Discount
          </h2>
          <p className="text-alpha/60 text-lg">
            Browse all products eligible for this special offer
          </p>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-20 bg-white">
            <Package className="w-20 h-20 mx-auto text-alpha/30 mb-6" />
            <p className="text-alpha/60 text-xl mb-8">
              No products available for this offer at the moment.
            </p>
            <Link
              href="/products"
              className="inline-block bg-alpha text-ivory py-4 px-10 text-sm uppercase tracking-wider font-medium hover:bg-[#8B4513] transition-colors"
            >
              Browse All Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.map((product: any) => (
              <Link
                key={product.id}
                href={`/product/${product.slug}`}
                className="group bg-white overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition-all duration-500"
              >
                {/* Product Image */}
                <div className="relative aspect-square overflow-hidden bg-creme">
                  {product.images && product.images.length > 0 ? (
                    <Image
                      src={product.images[0].image_url}
                      alt={product.name}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-700"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-16 h-16 text-alpha/20" />
                    </div>
                  )}
                  
                  {/* Discount Badge */}
                  <div className="absolute top-4 right-4 bg-[#8B4513] text-ivory px-4 py-2 rounded-full text-sm font-bold shadow-lg">
                    {offer.discount_percentage}% OFF
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-6">
                  <h3 className="text-lg font-medium text-alpha mb-2 line-clamp-2 group-hover:text-[#8B4513] transition-colors">
                    {product.name}
                  </h3>
                  
                  {product.category && (
                    <p className="text-sm text-alpha/50 mb-3 uppercase tracking-wider">
                      {product.category.name}
                    </p>
                  )}
                  
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-[#8B4513]">
                      ₹{(product.price * (1 - offer.discount_percentage / 100)).toFixed(2)}
                    </span>
                    <span className="text-sm text-alpha/40 line-through">
                      ₹{product.price}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* How to Redeem */}
      <div className="bg-alpha py-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-secondary text-ivory mb-6">
            How to Redeem This Offer
          </h2>
          <p className="text-ivory/80 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
            Simply add eligible products to your cart and proceed to checkout. 
            Our team will apply the {offer.discount_percentage}% discount when sending your 
            personalized quotation via WhatsApp.
          </p>
          <Link
            href="/products"
            className="inline-block bg-ivory text-alpha py-4 px-10 text-sm uppercase tracking-wider font-medium hover:bg-ivory/90 transition-colors"
          >
            Start Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
