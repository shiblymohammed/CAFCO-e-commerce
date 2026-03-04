from rest_framework import generics, permissions, filters
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q
from .models import Collection, Category, Brand, Product
from .serializers import (
    CollectionSerializer,
    CategorySerializer,
    BrandSerializer,
    BrandDetailSerializer,
    ProductListSerializer,
    ProductDetailSerializer,
    ProductAdminSerializer
)


class IsAdminOrReadOnly(permissions.BasePermission):
    """Custom permission to only allow admins to edit."""
    
    def has_permission(self, request, view):
        # Read permissions for any request
        if request.method in permissions.SAFE_METHODS:
            return True
        
        # Write permissions only for admin
        return request.user and request.user.is_authenticated and hasattr(request.user, 'role') and request.user.role == 'admin'


class CollectionListView(generics.ListCreateAPIView):
    """List all collections or create a new collection."""
    
    serializer_class = CollectionSerializer
    permission_classes = [IsAdminOrReadOnly]
    
    def get_queryset(self):
        # For admin users, show all collections (including inactive)
        if self.request.user and self.request.user.is_authenticated and hasattr(self.request.user, 'role') and self.request.user.role == 'admin':
            return Collection.objects.all().order_by('display_order', 'name')
        # For public, only show active collections
        return Collection.objects.filter(is_active=True).order_by('display_order', 'name')


class CollectionDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update or delete a collection."""
    
    queryset = Collection.objects.all()
    serializer_class = CollectionSerializer
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = 'slug'


class CategoryListView(generics.ListCreateAPIView):
    """List all categories or create a new category."""
    
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]
    
    def get_queryset(self):
        # For admin users, show all categories (including inactive)
        if self.request.user and self.request.user.is_authenticated and hasattr(self.request.user, 'role') and self.request.user.role == 'admin':
            queryset = Category.objects.all().order_by('display_order', 'name')
        else:
            # For public, only show active categories
            queryset = Category.objects.filter(is_active=True).order_by('display_order', 'name')
        
        # Filter by collection if provided
        collection_id = self.request.query_params.get('collection', None)
        if collection_id:
            queryset = queryset.filter(collection_id=collection_id)
        
        return queryset


class CategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update or delete a category."""
    
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = 'slug'


class BrandListView(generics.ListCreateAPIView):
    """List all brands or create a new brand."""
    
    serializer_class = BrandSerializer
    permission_classes = [IsAdminOrReadOnly]
    
    def get_queryset(self):
        # For admin users, show all brands (including inactive)
        if self.request.user and self.request.user.is_authenticated and hasattr(self.request.user, 'role') and self.request.user.role == 'admin':
            return Brand.objects.all().order_by('name')
        # For public, only show active brands
        return Brand.objects.filter(is_active=True).order_by('name')


class BrandDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update or delete a brand with products."""
    
    queryset = Brand.objects.all()
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = 'slug'
    
    def get_serializer_class(self):
        if self.request.method == 'GET':
            return BrandDetailSerializer
        return BrandSerializer


class ProductListView(generics.ListCreateAPIView):
    """List all products with filtering or create a new product."""
    
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description']
    ordering_fields = ['created_at', 'name']
    ordering = ['-created_at']
    
    def get_queryset(self):
        queryset = Product.objects.filter(is_active=True).select_related(
            'collection', 'category', 'brand'
        )
        
        # Filter by collection
        collection = self.request.query_params.get('collection', None)
        if collection:
            queryset = queryset.filter(Q(collection__slug=collection) | Q(collection__id=collection))
        
        # Filter by category
        category = self.request.query_params.get('category', None)
        if category:
            queryset = queryset.filter(Q(category__slug=category) | Q(category__id=category))
        
        # Filter by brand
        brand = self.request.query_params.get('brand', None)
        if brand:
            queryset = queryset.filter(Q(brand__slug=brand) | Q(brand__id=brand))
        
        # Filter by material
        material = self.request.query_params.get('material', None)
        if material:
            queryset = queryset.filter(materials__contains=[material])
        
        # Filter by color
        color = self.request.query_params.get('color', None)
        if color:
            queryset = queryset.filter(colors__contains=[color])
        
        # Filter by bestseller
        is_bestseller = self.request.query_params.get('is_bestseller', None)
        if is_bestseller and is_bestseller.lower() == 'true':
            queryset = queryset.filter(is_bestseller=True)
        
        # Filter by hot selling
        is_hot_selling = self.request.query_params.get('is_hot_selling', None)
        if is_hot_selling and is_hot_selling.lower() == 'true':
            queryset = queryset.filter(is_hot_selling=True)
        
        return queryset
    
    def get_serializer_class(self):
        # Use admin serializer for authenticated admin users
        if self.request.user and self.request.user.is_authenticated and hasattr(self.request.user, 'role') and self.request.user.role == 'admin':
            return ProductAdminSerializer
        return ProductListSerializer


class ProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update or delete a product."""
    
    queryset = Product.objects.all()
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = 'slug'
    
    def get_serializer_class(self):
        # Use admin serializer for authenticated admin users
        if self.request.user and self.request.user.is_authenticated and hasattr(self.request.user, 'role') and self.request.user.role == 'admin':
            return ProductAdminSerializer
        return ProductDetailSerializer
    
    def get_queryset(self):
        return Product.objects.select_related('collection', 'category', 'brand')
