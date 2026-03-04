from rest_framework import serializers
from .models import Collection, Category, Brand, Product


class CollectionSerializer(serializers.ModelSerializer):
    """Serializer for Collection model."""
    
    product_count = serializers.IntegerField(read_only=True)
    
    class Meta:
        model = Collection
        fields = ['id', 'name', 'slug', 'subtitle', 'description', 'image_url', 'display_order', 'is_featured', 'is_active', 'product_count', 'created_at']
        read_only_fields = ['id', 'slug', 'product_count', 'created_at']


class CategorySerializer(serializers.ModelSerializer):
    """Serializer for Category model."""
    
    collection_name = serializers.CharField(source='collection.name', read_only=True)
    product_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'image_url', 'featured_icon_url', 'collection', 'collection_name', 'display_order', 'is_featured', 'is_active', 'product_count', 'created_at']
        read_only_fields = ['id', 'slug', 'product_count', 'created_at']
    
    def get_product_count(self, obj):
        return obj.products.filter(is_active=True).count()


class BrandSerializer(serializers.ModelSerializer):
    """Serializer for Brand model."""
    
    class Meta:
        model = Brand
        fields = ['id', 'name', 'slug', 'description', 'logo_url', 'is_active', 'created_at']
        read_only_fields = ['id', 'slug', 'created_at']


class ProductListSerializer(serializers.ModelSerializer):
    """Serializer for Product list (customer-facing, no prices but includes stock availability)."""
    
    collection_name = serializers.CharField(source='collection.name', read_only=True)
    collection_slug = serializers.CharField(source='collection.slug', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    category_slug = serializers.CharField(source='category.slug', read_only=True)
    brand_name = serializers.CharField(source='brand.name', read_only=True, allow_null=True)
    brand_slug = serializers.CharField(source='brand.slug', read_only=True, allow_null=True)
    is_in_stock = serializers.BooleanField(read_only=True)
    
    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'description', 'dimensions', 'colors', 'materials',
            'collection', 'collection_name', 'collection_slug',
            'category', 'category_name', 'category_slug',
            'brand', 'brand_name', 'brand_slug',
            'images', 'is_bestseller', 'is_hot_selling', 'is_in_stock', 'created_at'
        ]
        read_only_fields = ['id', 'slug', 'created_at']


class ProductDetailSerializer(serializers.ModelSerializer):
    """Serializer for Product detail (customer-facing, no prices but includes stock availability)."""
    
    collection_name = serializers.CharField(source='collection.name', read_only=True)
    collection_slug = serializers.CharField(source='collection.slug', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    category_slug = serializers.CharField(source='category.slug', read_only=True)
    brand_name = serializers.CharField(source='brand.name', read_only=True, allow_null=True)
    brand_slug = serializers.CharField(source='brand.slug', read_only=True, allow_null=True)
    brand_logo = serializers.URLField(source='brand.logo_url', read_only=True, allow_null=True)
    is_in_stock = serializers.BooleanField(read_only=True)
    
    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'description', 'dimensions', 'colors', 'materials',
            'collection', 'collection_name', 'collection_slug',
            'category', 'category_name', 'category_slug',
            'brand', 'brand_name', 'brand_slug', 'brand_logo',
            'images', 'is_bestseller', 'is_hot_selling', 'is_in_stock', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'slug', 'created_at', 'updated_at']


class ProductAdminSerializer(serializers.ModelSerializer):
    """Serializer for Product (admin-facing, includes prices and stock)."""
    
    collection_name = serializers.CharField(source='collection.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    brand_name = serializers.CharField(source='brand.name', read_only=True, allow_null=True)
    discount_percentage = serializers.DecimalField(max_digits=5, decimal_places=2, read_only=True)
    is_in_stock = serializers.BooleanField(read_only=True)
    is_low_stock = serializers.BooleanField(read_only=True)
    
    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'description', 'dimensions', 'colors', 'materials',
            'mrp', 'price', 'discount_percentage',
            'stock_quantity', 'low_stock_threshold', 'is_in_stock', 'is_low_stock',
            'collection', 'collection_name',
            'category', 'category_name',
            'brand', 'brand_name',
            'images', 'is_bestseller', 'is_hot_selling', 'is_active',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'slug', 'discount_percentage', 'is_in_stock', 'is_low_stock', 'created_at', 'updated_at']


class BrandDetailSerializer(serializers.ModelSerializer):
    """Serializer for Brand detail with products."""
    
    products = ProductListSerializer(many=True, read_only=True)
    product_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Brand
        fields = ['id', 'name', 'slug', 'description', 'logo_url', 'is_active', 'product_count', 'products', 'created_at']
        read_only_fields = ['id', 'slug', 'created_at']
    
    def get_product_count(self, obj):
        return obj.products.filter(is_active=True).count()
