import Link from "next/link";
import { ApiClient } from "@/src/lib/api";
import { Tag, Calendar } from "lucide-react";

export const metadata = {
  title: "Special Offers & Deals - CAFCO Home",
  description: "Discover exclusive furniture deals and promotions. Save on quality furniture for your home.",
};

async function getOffers() {
  try {
    const data = await ApiClient.getOffers();
    // Handle paginated response
    return Array.isArray(data) ? data : (data?.results || []);
  } catch (error) {
    console.error("Error fetching offers:", error);
    return [];
  }
}

export default async function OffersPage() {
  const offers = await getOffers();

  const activeOffers = offers.filter((offer: any) => {
    const now = new Date();
    const endDate = new Date(offer.end_date);
    return offer.is_active && endDate > now;
  });

  return (
    <div className="min-h-screen bg-creme">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#8B4513] to-[#A0522D] py-16 md:py-24">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-secondary text-ivory mb-4">
              Special Offers
            </h1>
            <p className="text-ivory/90 text-lg md:text-xl max-w-2xl mx-auto">
              Exclusive deals on quality furniture - Limited time only!
            </p>
          </div>
        </div>
      </div>

      {/* Offers Grid */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {activeOffers.length === 0 ? (
          <div className="text-center py-20">
            <Tag className="w-20 h-20 mx-auto text-alpha/40 mb-6" />
            <p className="text-alpha/60 text-xl">
              No active offers at the moment. Check back soon!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {activeOffers.map((offer: any) => {
              const daysLeft = Math.ceil(
                (new Date(offer.end_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
              );

              return (
                <Link
                  key={offer.id}
                  href={`/offers/${offer.id}`}
                  className="group bg-white overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition-all duration-500"
                >
                  {/* Offer Header */}
                  <div className="bg-gradient-to-r from-[#8B4513] to-[#A0522D] p-8 text-ivory relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-ivory/10 rounded-full -mr-16 -mt-16" />
                    <div className="relative z-10">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h2 className="text-2xl font-secondary mb-2">{offer.name}</h2>
                          <p className="text-ivory/80 text-sm uppercase tracking-wider">
                            {offer.apply_to} Offer
                          </p>
                        </div>
                        <div className="bg-ivory text-[#8B4513] rounded-full w-20 h-20 flex items-center justify-center flex-shrink-0 ml-4 shadow-lg">
                          <div className="text-center">
                            <div className="text-3xl font-bold">{offer.discount_percentage}%</div>
                            <div className="text-xs font-medium">OFF</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Offer Content */}
                  <div className="p-6">
                    <p className="text-alpha/80 mb-4 line-clamp-3 leading-relaxed">
                      {offer.description}
                    </p>

                    {/* Applicable Items */}
                    {offer.applicable_items_display && (
                      <div className="mb-4 p-3 bg-creme rounded">
                        <p className="text-sm text-alpha/70">
                          <span className="font-medium">Applies to:</span> {offer.applicable_items_display}
                        </p>
                      </div>
                    )}

                    {/* Validity Info */}
                    <div className="flex items-center gap-4 text-sm text-alpha/60 mb-6">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>
                          Until {new Date(offer.end_date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                      {daysLeft > 0 && daysLeft <= 7 && (
                        <div className="flex items-center gap-2 text-[#8B4513]">
                          <Tag className="w-4 h-4" />
                          <span className="font-medium">{daysLeft} days left</span>
                        </div>
                      )}
                    </div>

                    {/* CTA Button */}
                    <button className="w-full py-3 bg-alpha text-ivory text-sm font-medium uppercase tracking-wider group-hover:bg-[#8B4513] transition-colors duration-300">
                      View Products
                    </button>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Info Section */}
        <div className="mt-20 bg-white p-10 text-center max-w-3xl mx-auto">
          <h2 className="text-3xl font-secondary text-alpha mb-4">
            How to Redeem Offers
          </h2>
          <p className="text-alpha/70 leading-relaxed">
            Simply add eligible products to your cart and proceed to checkout. 
            Our team will apply the applicable discounts when sending your 
            personalized quotation via WhatsApp.
          </p>
        </div>
      </div>
    </div>
  );
}
