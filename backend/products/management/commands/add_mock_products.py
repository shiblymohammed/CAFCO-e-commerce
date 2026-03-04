from django.core.management.base import BaseCommand
from products.models import Collection, Category, Brand, Product
from django.utils.text import slugify


class Command(BaseCommand):
    help = 'Add mock product data to the database'

    def handle(self, *args, **kwargs):
        self.stdout.write('Adding mock data...')

        # Create Collections
        collections_data = [
            {
                'name': 'Living',
                'subtitle': 'Comfort meets style',
                'description': 'Transform your living space with our curated collection of sofas, chairs, and tables designed for modern comfort.',
                'image_url': 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&h=800&fit=crop',
                'is_featured': True,
                'display_order': 1
            },
            {
                'name': 'Dining',
                'subtitle': 'Gather in style',
                'description': 'Elegant dining furniture that brings family and friends together for memorable meals.',
                'image_url': 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=1200&h=800&fit=crop',
                'is_featured': True,
                'display_order': 2
            },
            {
                'name': 'Bedroom',
                'subtitle': 'Rest and rejuvenate',
                'description': 'Create your perfect sanctuary with our luxurious bedroom furniture collection.',
                'image_url': 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=1200&h=800&fit=crop',
                'is_featured': True,
                'display_order': 3
            },
        ]

        collections = {}
        for data in collections_data:
            collection, created = Collection.objects.get_or_create(
                slug=slugify(data['name']),
                defaults=data
            )
            collections[data['name']] = collection
            if created:
                self.stdout.write(self.style.SUCCESS(f'Created collection: {collection.name}'))

        # Create Categories
        categories_data = [
            {
                'name': 'Sofas',
                'description': 'Comfortable and stylish sofas for your living space',
                'collection': 'Living',
                'image_url': 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&h=600&fit=crop',
                'featured_icon_url': 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200&h=200&fit=crop',
                'is_featured': True,
                'display_order': 1
            },
            {
                'name': 'Chairs',
                'description': 'Elegant seating solutions for every room',
                'collection': 'Living',
                'image_url': 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=800&h=600&fit=crop',
                'featured_icon_url': 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=200&h=200&fit=crop',
                'is_featured': True,
                'display_order': 2
            },
            {
                'name': 'Tables',
                'description': 'Functional and beautiful tables for any space',
                'collection': 'Living',
                'image_url': 'https://images.unsplash.com/photo-1595123550441-d377e017de6a?w=800&h=600&fit=crop',
                'featured_icon_url': 'https://images.unsplash.com/photo-1595123550441-d377e017de6a?w=200&h=200&fit=crop',
                'is_featured': True,
                'display_order': 3
            },
            {
                'name': 'Dining Tables',
                'description': 'Gather around beautiful dining tables',
                'collection': 'Dining',
                'image_url': 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=800&h=600&fit=crop',
                'featured_icon_url': 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=200&h=200&fit=crop',
                'is_featured': True,
                'display_order': 4
            },
            {
                'name': 'Dining Chairs',
                'description': 'Comfortable seating for your dining room',
                'collection': 'Dining',
                'image_url': 'https://images.unsplash.com/photo-1503602642458-232111445657?w=800&h=600&fit=crop',
                'featured_icon_url': 'https://images.unsplash.com/photo-1503602642458-232111445657?w=200&h=200&fit=crop',
                'is_featured': True,
                'display_order': 5
            },
            {
                'name': 'Beds',
                'description': 'Luxurious beds for restful sleep',
                'collection': 'Bedroom',
                'image_url': 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&h=600&fit=crop',
                'featured_icon_url': 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=200&h=200&fit=crop',
                'is_featured': True,
                'display_order': 6
            },
        ]

        categories = {}
        for data in categories_data:
            collection_name = data.pop('collection')
            category, created = Category.objects.get_or_create(
                slug=slugify(data['name']),
                defaults={
                    **data,
                    'collection': collections[collection_name]
                }
            )
            categories[data['name']] = category
            if created:
                self.stdout.write(self.style.SUCCESS(f'Created category: {category.name}'))

        # Create Brand
        brand, created = Brand.objects.get_or_create(
            slug='cafco-home',
            defaults={
                'name': 'CAFCO Home',
                'description': 'Premium furniture crafted with care',
                'logo_url': 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=200&h=200&fit=crop'
            }
        )
        if created:
            self.stdout.write(self.style.SUCCESS(f'Created brand: {brand.name}'))

        # Create Products
        products_data = [
            {
                'name': 'Luxe Velvet Sofa',
                'description': 'A stunning 3-seater sofa upholstered in premium velvet with deep button tufting and elegant curved arms.',
                'collection': 'Living',
                'category': 'Sofas',
                'dimensions': {'length': 220, 'width': 90, 'height': 85, 'unit': 'cm'},
                'colors': ['Navy Blue', 'Emerald Green', 'Charcoal Gray'],
                'materials': ['Velvet', 'Solid Wood Frame', 'High-Density Foam'],
                'mrp': 89999.00,
                'price': 69999.00,
                'stock_quantity': 15,
                'is_bestseller': True,
                'is_hot_selling': True,
                'images': [
                    {'url': 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&h=1000&fit=crop', 'alt': 'Luxe Velvet Sofa', 'order': 1},
                    {'url': 'https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=800&h=1000&fit=crop', 'alt': 'Luxe Velvet Sofa Detail', 'order': 2},
                ]
            },
            {
                'name': 'Modern Lounge Chair',
                'description': 'Contemporary accent chair with sleek lines and plush cushioning, perfect for reading corners.',
                'collection': 'Living',
                'category': 'Chairs',
                'dimensions': {'length': 75, 'width': 80, 'height': 90, 'unit': 'cm'},
                'colors': ['Beige', 'Mustard Yellow', 'Terracotta'],
                'materials': ['Linen Fabric', 'Walnut Wood', 'Foam Padding'],
                'mrp': 24999.00,
                'price': 19999.00,
                'stock_quantity': 25,
                'is_bestseller': True,
                'is_hot_selling': False,
                'images': [
                    {'url': 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=800&h=1000&fit=crop', 'alt': 'Modern Lounge Chair', 'order': 1},
                ]
            },
            {
                'name': 'Marble Coffee Table',
                'description': 'Elegant coffee table featuring genuine Italian marble top with brass-finished metal legs.',
                'collection': 'Living',
                'category': 'Tables',
                'dimensions': {'length': 120, 'width': 60, 'height': 45, 'unit': 'cm'},
                'colors': ['White Marble', 'Black Marble'],
                'materials': ['Italian Marble', 'Brass Metal', 'Tempered Glass'],
                'mrp': 45999.00,
                'price': 39999.00,
                'stock_quantity': 10,
                'is_bestseller': False,
                'is_hot_selling': True,
                'images': [
                    {'url': 'https://images.unsplash.com/photo-1595123550441-d377e017de6a?w=800&h=1000&fit=crop', 'alt': 'Marble Coffee Table', 'order': 1},
                ]
            },
            {
                'name': 'Scandinavian Dining Table',
                'description': 'Minimalist dining table crafted from solid oak with clean lines and natural finish.',
                'collection': 'Dining',
                'category': 'Dining Tables',
                'dimensions': {'length': 180, 'width': 90, 'height': 75, 'unit': 'cm'},
                'colors': ['Natural Oak', 'Walnut Brown'],
                'materials': ['Solid Oak Wood', 'Natural Oil Finish'],
                'mrp': 65999.00,
                'price': 54999.00,
                'stock_quantity': 8,
                'is_bestseller': True,
                'is_hot_selling': True,
                'images': [
                    {'url': 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=800&h=1000&fit=crop', 'alt': 'Scandinavian Dining Table', 'order': 1},
                ]
            },
            {
                'name': 'Upholstered Dining Chair',
                'description': 'Comfortable dining chair with padded seat and backrest, featuring elegant tapered legs.',
                'collection': 'Dining',
                'category': 'Dining Chairs',
                'dimensions': {'length': 50, 'width': 55, 'height': 85, 'unit': 'cm'},
                'colors': ['Light Gray', 'Navy Blue', 'Cream'],
                'materials': ['Linen Upholstery', 'Solid Wood Legs', 'Foam Cushioning'],
                'mrp': 12999.00,
                'price': 9999.00,
                'stock_quantity': 40,
                'is_bestseller': False,
                'is_hot_selling': True,
                'images': [
                    {'url': 'https://images.unsplash.com/photo-1503602642458-232111445657?w=800&h=1000&fit=crop', 'alt': 'Upholstered Dining Chair', 'order': 1},
                ]
            },
            {
                'name': 'King Size Platform Bed',
                'description': 'Contemporary platform bed with upholstered headboard and sturdy slat support system.',
                'collection': 'Bedroom',
                'category': 'Beds',
                'dimensions': {'length': 210, 'width': 180, 'height': 120, 'unit': 'cm'},
                'colors': ['Charcoal Gray', 'Beige', 'Navy Blue'],
                'materials': ['Fabric Upholstery', 'Solid Wood Frame', 'Plywood Slats'],
                'mrp': 79999.00,
                'price': 64999.00,
                'stock_quantity': 12,
                'is_bestseller': True,
                'is_hot_selling': False,
                'images': [
                    {'url': 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&h=1000&fit=crop', 'alt': 'King Size Platform Bed', 'order': 1},
                ]
            },
            {
                'name': 'Bouclé Accent Chair',
                'description': 'Trendy accent chair in soft bouclé fabric with curved silhouette and swivel base.',
                'collection': 'Living',
                'category': 'Chairs',
                'dimensions': {'length': 70, 'width': 75, 'height': 80, 'unit': 'cm'},
                'colors': ['Ivory', 'Sage Green'],
                'materials': ['Bouclé Fabric', 'Metal Swivel Base', 'Foam Padding'],
                'mrp': 32999.00,
                'price': 27999.00,
                'stock_quantity': 18,
                'is_bestseller': False,
                'is_hot_selling': True,
                'images': [
                    {'url': 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=1000&fit=crop', 'alt': 'Bouclé Accent Chair', 'order': 1},
                ]
            },
            {
                'name': 'Industrial Console Table',
                'description': 'Rustic console table combining reclaimed wood with black metal frame for industrial charm.',
                'collection': 'Living',
                'category': 'Tables',
                'dimensions': {'length': 140, 'width': 40, 'height': 80, 'unit': 'cm'},
                'colors': ['Natural Wood', 'Dark Walnut'],
                'materials': ['Reclaimed Wood', 'Metal Frame', 'Clear Coat Finish'],
                'mrp': 28999.00,
                'price': 23999.00,
                'stock_quantity': 15,
                'is_bestseller': True,
                'is_hot_selling': True,
                'images': [
                    {'url': 'https://images.unsplash.com/photo-1618220179428-22790b461013?w=800&h=1000&fit=crop', 'alt': 'Industrial Console Table', 'order': 1},
                ]
            },
            {
                'name': 'Tufted Ottoman',
                'description': 'Versatile tufted ottoman that serves as extra seating, footrest, or coffee table.',
                'collection': 'Living',
                'category': 'Chairs',
                'dimensions': {'length': 90, 'width': 90, 'height': 45, 'unit': 'cm'},
                'colors': ['Gray', 'Blush Pink', 'Navy'],
                'materials': ['Velvet Upholstery', 'Button Tufting', 'Wooden Legs'],
                'mrp': 18999.00,
                'price': 14999.00,
                'stock_quantity': 22,
                'is_bestseller': False,
                'is_hot_selling': True,
                'images': [
                    {'url': 'https://images.unsplash.com/photo-1550226891-ef816aed4a98?w=800&h=1000&fit=crop', 'alt': 'Tufted Ottoman', 'order': 1},
                ]
            },
            {
                'name': 'Round Dining Table',
                'description': 'Space-saving round dining table perfect for intimate gatherings and small spaces.',
                'collection': 'Dining',
                'category': 'Dining Tables',
                'dimensions': {'length': 120, 'width': 120, 'height': 75, 'unit': 'cm'},
                'colors': ['White', 'Natural Oak'],
                'materials': ['MDF Top', 'Solid Wood Legs', 'Lacquer Finish'],
                'mrp': 38999.00,
                'price': 32999.00,
                'stock_quantity': 14,
                'is_bestseller': True,
                'is_hot_selling': False,
                'images': [
                    {'url': 'https://images.unsplash.com/photo-1565538810643-b5bdb714032a?w=800&h=1000&fit=crop', 'alt': 'Round Dining Table', 'order': 1},
                ]
            },
        ]

        for data in products_data:
            collection_name = data.pop('collection')
            category_name = data.pop('category')
            
            product, created = Product.objects.get_or_create(
                slug=slugify(data['name']),
                defaults={
                    **data,
                    'collection': collections[collection_name],
                    'category': categories[category_name],
                    'brand': brand
                }
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f'Created product: {product.name}'))

        self.stdout.write(self.style.SUCCESS('Mock data added successfully!'))
