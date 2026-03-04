from django.contrib import admin
from .models import Collection, Category, Brand, Product


@admin.register(Collection)
class CollectionAdmin(admin.ModelAdmin):
    """Admin interface for Collection model."""
    
    list_display = ('name', 'slug', 'display_order', 'is_active', 'created_at')
    list_filter = ('is_active', 'created_at')
    search_fields = ('name', 'slug')
    prepopulated_fields = {'slug': ('name',)}
    ordering = ('display_order', 'name')


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    """Admin interface for Category model."""
    
    list_display = ('name', 'collection', 'slug', 'display_order', 'is_active', 'created_at')
    list_filter = ('collection', 'is_active', 'created_at')
    search_fields = ('name', 'slug')
    prepopulated_fields = {'slug': ('name',)}
    ordering = ('collection', 'display_order', 'name')


@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):
    """Admin interface for Brand model."""
    
    list_display = ('name', 'slug', 'is_active', 'created_at')
    list_filter = ('is_active', 'created_at')
    search_fields = ('name', 'slug')
    prepopulated_fields = {'slug': ('name',)}
    ordering = ('name',)


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    """Admin interface for Product model."""
    
    list_display = ('name', 'collection', 'category', 'brand', 'price', 'is_bestseller', 'is_hot_selling', 'is_active')
    list_filter = ('collection', 'category', 'brand', 'is_bestseller', 'is_hot_selling', 'is_active', 'created_at')
    search_fields = ('name', 'slug', 'description')
    prepopulated_fields = {'slug': ('name',)}
    ordering = ('-created_at',)
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('name', 'slug', 'description')
        }),
        ('Categorization', {
            'fields': ('collection', 'category', 'brand')
        }),
        ('Attributes', {
            'fields': ('dimensions', 'colors', 'materials', 'images')
        }),
        ('Pricing', {
            'fields': ('mrp', 'price')
        }),
        ('Flags', {
            'fields': ('is_bestseller', 'is_hot_selling', 'is_active')
        }),
    )
