"use client";

import Image from "next/image";
import { useState, useEffect, useRef, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ShoppingCart, Heart } from "lucide-react";
import { ApiClient, ApiClientError } from "@/src/lib/api/client";
import { ProductCard, ProductCardImage, ProductCardImageContainer, ProductCardTitle, ProductCardMeta, ProductCardWishlist, ProductCardQuickAdd, ProductCardBadge } from "@/src/components/ui/ProductCard";
import { useCart } from "@/src/contexts/CartContext";
import { useWishlist } from "@/src/contexts/WishlistContext";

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

export default function ProductDetailsPage() {
    const params = useParams();
    const slug = params.slug as string;

    const [product, setProduct] = useState<Product | null>(null);
    const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const { addItem } = useCart();
    const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();

    const [selectedColor, setSelectedColor] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [activeAccordion, setActiveAccordion] = useState<string | null>("description");
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [isAutoPlaying, setIsAutoPlaying] = useState(true);
    const [showMagnifier, setShowMagnifier] = useState(false);
    const [magnifierPosition, setMagnifierPosition] = useState({ x: 0, y: 0 });
    const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
    const imageContainerRef = useRef<HTMLDivElement>(null);

    const MAGNIFIER_SIZE = 200;
    const ZOOM_LEVEL = 2.5;
    const AUTO_SWITCH_INTERVAL = 4000;

    const [imgDimensions, setImgDimensions] = useState({ width: 0, height: 0 });

    const isProductInWishlist = product ? isInWishlist(product.id) : false;

    const handleAddToCart = () => {
        if (product && product.is_in_stock) {
            addItem(product, quantity);
        }
    };

    const handleToggleWishlist = () => {
        if (!product) return;
        
        if (isProductInWishlist) {
            removeFromWishlist(product.id);
        } else {
            addToWishlist(product);
        }
    };

    // Fetch product data
    useEffect(() => {
        async function fetchProduct() {
            try {
                setLoading(true);
                const productData = await ApiClient.getProductBySlug(slug);
                setProduct(productData);
                
                if (productData.colors && productData.colors.length > 0) {
                    setSelectedColor(productData.colors[0]);
                }

                if (productData.category) {
                    const relatedData = await ApiClient.getProducts({
                        category: productData.category.toString(),
                        page_size: "4",
                    });
                    const relatedArray = relatedData.results || relatedData;
                    setRelatedProducts(
                        (Array.isArray(relatedArray) ? relatedArray : []).filter((p: Product) => p.id !== productData.id).slice(0, 4)
                    );
                }
            } catch (err) {
                console.error("Error fetching product:", err);
                if (err instanceof ApiClientError) {
                    setError(err.error.message);
                } else {
                    setError("Failed to load product");
                }
            } finally {
                setLoading(false);
            }
        }

        fetchProduct();
    }, [slug]);

    const toggleAccordion = (id: string) => {
        setActiveAccordion(activeAccordion === id ? null : id);
    };

    const handlePrevImage = useCallback(() => {
        if (!product || product.images.length === 0) return;
        setCurrentImageIndex((prev) => (prev === 0 ? product.images.length - 1 : prev - 1));
    }, [product]);

    const handleNextImage = useCallback(() => {
        if (!product || product.images.length === 0) return;
        setCurrentImageIndex((prev) => (prev === product.images.length - 1 ? 0 : prev + 1));
    }, [product]);

    useEffect(() => {
        if (!isAutoPlaying || !product || product.images.length === 0) return;

        const interval = setInterval(() => {
            handleNextImage();
        }, AUTO_SWITCH_INTERVAL);

        return () => clearInterval(interval);
    }, [isAutoPlaying, handleNextImage, product]);

    useEffect(() => {
        if (imageContainerRef.current) {
            const rect = imageContainerRef.current.getBoundingClientRect();
            setImgDimensions({ width: rect.width, height: rect.height });
        }
    }, [currentImageIndex]);

    const handleMouseEnter = () => {
        setIsAutoPlaying(false);
        if (imageContainerRef.current) {
            const rect = imageContainerRef.current.getBoundingClientRect();
            setImgDimensions({ width: rect.width, height: rect.height });
        }
    };

    const handleMouseLeave = () => {
        setIsAutoPlaying(true);
        setShowMagnifier(false);
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!imageContainerRef.current) return;

        const rect = imageContainerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        setCursorPosition({ x, y });
        setMagnifierPosition({ x, y });
        setShowMagnifier(true);
    };

    const formatDimensions = () => {
        if (!product?.dimensions) return "Dimensions not available";
        const { length, width, height, unit = "cm" } = product.dimensions;
        if (length && width && height) {
            return `W ${width}${unit} x D ${length}${unit} x H ${height}${unit}`;
        }
        return "Dimensions not available";
    };

    if (loading) {
        return (
            <div className="bg-creme min-h-screen pt-20 flex items-center justify-center">
                <p className="text-alpha/60 font-primary">Loading product...</p>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="bg-creme min-h-screen pt-20">
                <div className="max-w-[1440px] mx-auto px-4 py-20 text-center">
                    <h1 className="text-2xl font-secondary text-alpha mb-3">Product Not Found</h1>
                    <p className="text-alpha/60 mb-6">{error || "The product you're looking for doesn't exist."}</p>
                    <Link href="/collections" className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-primary border-b border-alpha pb-1 hover:text-tango hover:border-tango transition-colors">
                        Browse Collections
                    </Link>
                </div>
            </div>
        );
    }

    const productImages = product.images && product.images.length > 0 
        ? product.images.map(img => img.url) 
        : ['https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?q=80&w=1200&auto=format&fit=crop'];

    return (
        <div className="bg-creme min-h-screen pt-16 md:pt-20 lg:pt-24 border-b border-alpha/10">
            {/* Breadcrumbs */}
            <div className="max-w-[1920px] mx-auto px-4 md:px-8 py-4 border-b border-alpha/10">
                <nav className="flex items-center gap-2 text-xs text-alpha/60">
                    <Link href="/" className="hover:text-alpha transition-colors">Home</Link>
                    <span>/</span>
                    <Link href="/collections" className="hover:text-alpha transition-colors">Collections</Link>
                    <span>/</span>
                    <Link href={`/collections/${product.collection_slug}`} className="hover:text-alpha transition-colors">{product.collection_name}</Link>
                    <span>/</span>
                    <span className="text-alpha">{product.name}</span>
                </nav>
            </div>

            {/* Product Section */}
            <section className="max-w-[1920px] mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-12">

                    {/* Left: Gallery */}
                    <div className="lg:col-span-7 lg:border-r border-alpha/10">
                        <div className="p-0 md:p-6 lg:p-8">

                            {/* Main Image */}
                            <div
                                ref={imageContainerRef}
                                className="relative w-full aspect-square md:aspect-[4/3] overflow-hidden bg-[#f5f5f5] group cursor-crosshair"
                                onMouseEnter={handleMouseEnter}
                                onMouseLeave={handleMouseLeave}
                                onMouseMove={handleMouseMove}
                            >
                                <Image
                                    src={productImages[currentImageIndex]}
                                    alt={`${product.name} - View ${currentImageIndex + 1}`}
                                    fill
                                    sizes="(max-width: 768px) 100vw, 60vw"
                                    className="object-cover"
                                    priority
                                />

                                {showMagnifier && (
                                    <div
                                        className="hidden md:block absolute pointer-events-none rounded-full border-4 border-white shadow-2xl overflow-hidden z-10"
                                        style={{
                                            width: MAGNIFIER_SIZE,
                                            height: MAGNIFIER_SIZE,
                                            left: cursorPosition.x - MAGNIFIER_SIZE / 2,
                                            top: cursorPosition.y - MAGNIFIER_SIZE / 2,
                                        }}
                                    >
                                        <div
                                            className="w-full h-full"
                                            style={{
                                                backgroundImage: `url(${productImages[currentImageIndex]})`,
                                                backgroundSize: `${imgDimensions.width * ZOOM_LEVEL}px ${imgDimensions.height * ZOOM_LEVEL}px`,
                                                backgroundPosition: `-${magnifierPosition.x * ZOOM_LEVEL - MAGNIFIER_SIZE / 2}px -${magnifierPosition.y * ZOOM_LEVEL - MAGNIFIER_SIZE / 2}px`,
                                                backgroundRepeat: 'no-repeat',
                                            }}
                                        />
                                    </div>
                                )}

                                <button
                                    onClick={(e) => { e.stopPropagation(); handlePrevImage(); }}
                                    className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 bg-white/90 md:bg-white hover:bg-white rounded-full flex items-center justify-center shadow-md md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-200 z-20"
                                    aria-label="Previous image"
                                >
                                    <ChevronLeft className="w-5 h-5 md:w-6 md:h-6 text-alpha" />
                                </button>

                                <button
                                    onClick={(e) => { e.stopPropagation(); handleNextImage(); }}
                                    className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 bg-white/90 md:bg-white hover:bg-white rounded-full flex items-center justify-center shadow-md md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-200 z-20"
                                    aria-label="Next image"
                                >
                                    <ChevronRight className="w-5 h-5 md:w-6 md:h-6 text-alpha" />
                                </button>

                                <div className="absolute bottom-3 md:bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 md:gap-2 z-20">
                                    {productImages.map((_, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setCurrentImageIndex(i)}
                                            className={`h-1.5 md:h-2 rounded-full transition-all duration-300 ${currentImageIndex === i
                                                ? 'bg-alpha w-5 md:w-6'
                                                : 'bg-alpha/40 hover:bg-alpha/60 w-1.5 md:w-2'
                                                }`}
                                            aria-label={`Go to image ${i + 1}`}
                                        />
                                    ))}
                                </div>
                            </div>

                            {/* Thumbnails */}
                            <div className="flex gap-2 md:gap-3 overflow-x-auto p-3 md:p-0 md:pt-4">
                                {productImages.map((img, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setCurrentImageIndex(i)}
                                        className={`relative w-16 h-16 md:w-24 md:h-24 flex-shrink-0 overflow-hidden bg-[#f5f5f5] transition-all duration-200 ${currentImageIndex === i
                                            ? 'ring-2 ring-alpha'
                                            : 'opacity-60 hover:opacity-100'
                                            }`}
                                    >
                                        <Image
                                            src={img}
                                            alt={`Thumbnail ${i + 1}`}
                                            fill
                                            sizes="96px"
                                            className="object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right: Details */}
                    <div className="lg:col-span-5 relative">
                        <div className="lg:sticky lg:top-24 px-4 py-6 md:px-10 md:py-8 lg:px-12 lg:py-10 flex flex-col">

                            {/* Header */}
                            <div className="mb-6 md:mb-8">
                                <span className="text-[10px] md:text-xs font-primary uppercase tracking-[0.25em] text-alpha/60 mb-1 md:mb-2 block">
                                    {product.collection_name} Collection
                                </span>
                                <h1 className="text-2xl md:text-4xl lg:text-5xl font-secondary text-alpha leading-[1.1] mb-2 md:mb-4">
                                    {product.name}
                                </h1>
                                {!product.is_in_stock && (
                                    <p className="text-sm text-red-600 font-primary mb-2">Out of Stock</p>
                                )}
                                {product.is_bestseller && (
                                    <span className="inline-block px-3 py-1 bg-alpha/10 text-alpha text-xs uppercase tracking-wider mb-2">Bestseller</span>
                                )}
                            </div>

                            {/* Color Selection */}
                            {product.colors && product.colors.length > 0 && (
                                <div className="mb-6 md:mb-10">
                                    <span className="text-[10px] md:text-xs font-primary uppercase tracking-widest text-alpha/60 mb-3 md:mb-4 block">
                                        Available Colors: <span className="text-alpha">{selectedColor}</span>
                                    </span>
                                    <div className="flex gap-2 md:gap-3 flex-wrap">
                                        {product.colors.map((color) => (
                                            <button
                                                key={color}
                                                onClick={() => setSelectedColor(color)}
                                                className={`px-4 py-2 text-xs uppercase tracking-wider border transition-all ${selectedColor === color 
                                                    ? "border-alpha bg-alpha text-creme" 
                                                    : "border-alpha/20 hover:border-alpha"
                                                }`}
                                            >
                                                {color}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Materials */}
                            {product.materials && product.materials.length > 0 && (
                                <div className="mb-6 md:mb-10">
                                    <span className="text-[10px] md:text-xs font-primary uppercase tracking-widest text-alpha/60 mb-2 block">
                                        Materials
                                    </span>
                                    <p className="text-sm text-alpha/70 font-primary">
                                        {product.materials.join(", ")}
                                    </p>
                                </div>
                            )}

                            {/* Quantity Selector */}
                            <div className="mb-6 md:mb-8">
                                <span className="text-[10px] md:text-xs font-primary uppercase tracking-widest text-alpha/60 mb-3 block">
                                    Quantity
                                </span>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className="w-10 h-10 border border-alpha/20 hover:border-alpha flex items-center justify-center transition-colors"
                                        aria-label="Decrease quantity"
                                    >
                                        <span className="text-lg">−</span>
                                    </button>
                                    <span className="w-12 text-center font-primary text-alpha">{quantity}</span>
                                    <button
                                        onClick={() => setQuantity(quantity + 1)}
                                        className="w-10 h-10 border border-alpha/20 hover:border-alpha flex items-center justify-center transition-colors"
                                        aria-label="Increase quantity"
                                    >
                                        <span className="text-lg">+</span>
                                    </button>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="mb-6 md:mb-12 space-y-3 md:space-y-4">
                                <button 
                                    onClick={handleAddToCart}
                                    className="w-full bg-alpha text-creme py-4 md:py-5 px-6 md:px-8 text-[10px] md:text-xs uppercase tracking-[0.2em] hover:bg-alpha/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                                    disabled={!product.is_in_stock}
                                >
                                    <ShoppingCart className="w-4 h-4" />
                                    {product.is_in_stock ? "Add to Cart" : "Out of Stock"}
                                </button>
                                <button 
                                    onClick={handleToggleWishlist}
                                    className={`w-full border py-3 md:py-4 px-6 md:px-8 text-[10px] md:text-xs uppercase tracking-[0.2em] transition-colors flex items-center justify-center gap-3 ${
                                        isProductInWishlist 
                                            ? "border-red-500 text-red-600 bg-red-50 hover:bg-red-100" 
                                            : "border-alpha/20 text-alpha hover:border-alpha"
                                    }`}
                                >
                                    <Heart className={`w-4 h-4 ${isProductInWishlist ? "fill-current" : ""}`} />
                                    {isProductInWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
                                </button>
                            </div>

                            {/* Accordions */}
                            <div className="border-t border-alpha/10">
                                <div className="border-b border-alpha/10">
                                    <button
                                        onClick={() => toggleAccordion('description')}
                                        className="w-full py-4 md:py-5 flex items-center justify-between text-left group"
                                    >
                                        <span className="text-[10px] md:text-xs font-secondary uppercase tracking-widest text-alpha">Description</span>
                                        <span className={`text-lg md:text-xl font-light transform transition-transform duration-300 ${activeAccordion === 'description' ? 'rotate-45' : ''}`}>+</span>
                                    </button>
                                    <div className={`overflow-hidden transition-all duration-500 ease-in-out ${activeAccordion === 'description' ? 'max-h-96 opacity-100 mb-4 md:mb-6' : 'max-h-0 opacity-0'}`}>
                                        <p className="text-xs md:text-sm font-primary text-alpha/70 leading-relaxed">
                                            {product.description}
                                        </p>
                                    </div>
                                </div>

                                <div className="border-b border-alpha/10">
                                    <button
                                        onClick={() => toggleAccordion('dimensions')}
                                        className="w-full py-4 md:py-5 flex items-center justify-between text-left group"
                                    >
                                        <span className="text-[10px] md:text-xs font-secondary uppercase tracking-widest text-alpha">Dimensions</span>
                                        <span className={`text-lg md:text-xl font-light transform transition-transform duration-300 ${activeAccordion === 'dimensions' ? 'rotate-45' : ''}`}>+</span>
                                    </button>
                                    <div className={`overflow-hidden transition-all duration-500 ease-in-out ${activeAccordion === 'dimensions' ? 'max-h-40 opacity-100 mb-4 md:mb-6' : 'max-h-0 opacity-0'}`}>
                                        <p className="text-xs md:text-sm font-primary text-alpha/70 leading-relaxed">
                                            {formatDimensions()}
                                        </p>
                                    </div>
                                </div>

                                <div className="border-b border-alpha/10">
                                    <button
                                        onClick={() => toggleAccordion('details')}
                                        className="w-full py-4 md:py-5 flex items-center justify-between text-left group"
                                    >
                                        <span className="text-[10px] md:text-xs font-secondary uppercase tracking-widest text-alpha">Product Details</span>
                                        <span className={`text-lg md:text-xl font-light transform transition-transform duration-300 ${activeAccordion === 'details' ? 'rotate-45' : ''}`}>+</span>
                                    </button>
                                    <div className={`overflow-hidden transition-all duration-500 ease-in-out ${activeAccordion === 'details' ? 'max-h-40 opacity-100 mb-4 md:mb-6' : 'max-h-0 opacity-0'}`}>
                                        <div className="text-xs md:text-sm font-primary text-alpha/70 leading-relaxed space-y-2">
                                            <p><span className="text-alpha">Category:</span> {product.category_name}</p>
                                            <p><span className="text-alpha">Collection:</span> {product.collection_name}</p>
                                            {product.brand_name && <p><span className="text-alpha">Brand:</span> {product.brand_name}</p>}
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </section>

            {/* Related Products */}
            {relatedProducts.length > 0 && (
                <section className="py-12 md:py-24 border-t border-alpha/10">
                    <div className="max-w-[1920px] mx-auto px-4 md:px-8">
                        <div className="text-center mb-8 md:mb-16">
                            <h2 className="text-2xl md:text-3xl lg:text-4xl font-secondary text-alpha tracking-tight">
                                You May Also Like
                            </h2>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
                            {relatedProducts.map(p => {
                                const mainImage = p.images && p.images.length > 0 ? p.images[0].url : '/placeholder-product.jpg';
                                return (
                                    <ProductCard key={p.id} href={`/product/${p.slug}`}>
                                        <ProductCardImageContainer>
                                            <ProductCardWishlist product={p} />
                                            {p.is_bestseller && <ProductCardBadge variant="gold">Bestseller</ProductCardBadge>}
                                            {p.is_hot_selling && <ProductCardBadge variant="sale">Hot</ProductCardBadge>}
                                            <ProductCardImage src={mainImage} alt={p.name} />
                                            <ProductCardQuickAdd product={p} />
                                        </ProductCardImageContainer>
                                        <div className="flex flex-col items-start px-1 md:px-2 pt-2 md:pt-4 pb-2">
                                            <ProductCardTitle>{p.name}</ProductCardTitle>
                                            <ProductCardMeta collection={p.collection_name} category={p.category_name} />
                                        </div>
                                    </ProductCard>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

        </div>
    );
}
