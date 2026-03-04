from django.db import models
from django.utils.text import slugify


class Collection(models.Model):
    """Top-level product grouping (e.g., Living, Dining, Bedroom)."""
    
    name = models.CharField(max_length=100)
    slug = models.SlugField(max_length=100, unique=True, db_index=True)
    subtitle = models.CharField(max_length=200, blank=True, default='', help_text='Short tagline for the collection')
    description = models.TextField()
    image_url = models.URLField(max_length=500, blank=True, default='')
    display_order = models.IntegerField(default=0)
    is_featured = models.BooleanField(default=False, help_text='Show as featured collection')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'collections'
        ordering = ['display_order', 'name']
        verbose_name = 'Collection'
        verbose_name_plural = 'Collections'
    
    def __str__(self):
        return self.name
    
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)
    
    @property
    def product_count(self):
        """Get the number of active products in this collection."""
        return self.products.filter(is_active=True).count()


class Category(models.Model):
    """Product type within a collection (e.g., Sofas, Chairs, Tables)."""
    
    name = models.CharField(max_length=100)
    slug = models.SlugField(max_length=100, unique=True, db_index=True)
    description = models.TextField()
    image_url = models.URLField(max_length=500, blank=True, default='')
    featured_icon_url = models.URLField(max_length=500, blank=True, default='', help_text='Icon/SVG for featured category display')
    collection = models.ForeignKey(
        Collection,
        on_delete=models.CASCADE,
        related_name='categories'
    )
    display_order = models.IntegerField(default=0)
    is_featured = models.BooleanField(default=False, help_text='Show in featured categories section')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'categories'
        ordering = ['display_order', 'name']
        verbose_name = 'Category'
        verbose_name_plural = 'Categories'
    
    def __str__(self):
        return f"{self.collection.name} - {self.name}"
    
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)


class Brand(models.Model):
    """Furniture manufacturer or brand identity."""
    
    name = models.CharField(max_length=100)
    slug = models.SlugField(max_length=100, unique=True, db_index=True)
    description = models.TextField()
    logo_url = models.URLField(max_length=500, blank=True, default='')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'brands'
        ordering = ['name']
        verbose_name = 'Brand'
        verbose_name_plural = 'Brands'
    
    def __str__(self):
        return self.name
    
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)


class Product(models.Model):
    """Furniture product with all attributes, pricing, and relationships."""
    
    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True, db_index=True)
    description = models.TextField()
    
    # Dimensions stored as JSON: {length, width, height, unit}
    dimensions = models.JSONField(default=dict)
    
    # Colors stored as JSON array: ["color1", "color2", ...]
    colors = models.JSONField(default=list)
    
    # Materials stored as JSON array: ["material1", "material2", ...]
    materials = models.JSONField(default=list)
    
    # Pricing (hidden from customer-facing API)
    mrp = models.DecimalField(max_digits=10, decimal_places=2)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    
    # Inventory
    stock_quantity = models.IntegerField(default=0, help_text="Available stock quantity")
    low_stock_threshold = models.IntegerField(default=5, help_text="Alert when stock falls below this number")
    
    # Relationships
    collection = models.ForeignKey(
        Collection,
        on_delete=models.CASCADE,
        related_name='products'
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name='products'
    )
    brand = models.ForeignKey(
        Brand,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='products'
    )
    
    # Images stored as JSON array: [{"url": "...", "alt": "...", "order": 1}, ...]
    images = models.JSONField(default=list)
    
    # Flags
    is_bestseller = models.BooleanField(default=False, help_text='Show in bestsellers section')
    is_hot_selling = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    
    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'products'
        ordering = ['-created_at']
        verbose_name = 'Product'
        verbose_name_plural = 'Products'
        indexes = [
            models.Index(fields=['slug']),
            models.Index(fields=['is_bestseller']),
            models.Index(fields=['is_hot_selling']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self):
        return self.name
    
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)
    
    @property
    def discount_percentage(self):
        """Calculate discount percentage from MRP."""
        if self.mrp > 0:
            return round(((self.mrp - self.price) / self.mrp) * 100, 2)
        return 0
    
    @property
    def is_in_stock(self):
        """Check if product is in stock."""
        return self.stock_quantity > 0
    
    @property
    def is_low_stock(self):
        """Check if product stock is low."""
        return 0 < self.stock_quantity <= self.low_stock_threshold
    
    def reduce_stock(self, quantity):
        """Reduce stock quantity."""
        if self.stock_quantity >= quantity:
            self.stock_quantity -= quantity
            self.save(update_fields=['stock_quantity'])
            return True
        return False
    
    def increase_stock(self, quantity):
        """Increase stock quantity."""
        self.stock_quantity += quantity
        self.save(update_fields=['stock_quantity'])
