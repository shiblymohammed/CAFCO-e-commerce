import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'cafcohome_api.settings')
django.setup()

from django.db import connection

def check_database():
    print("=" * 60)
    print("DATABASE CONNECTION ANALYSIS")
    print("=" * 60)
    
    # Check connection
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT version();")
            version = cursor.fetchone()[0]
            print(f"\n✅ PostgreSQL Connection: SUCCESS")
            print(f"   Version: {version}")
            
            # Get database info
            cursor.execute("SELECT current_database();")
            db_name = cursor.fetchone()[0]
            print(f"   Database: {db_name}")
            
            cursor.execute("SELECT current_user;")
            db_user = cursor.fetchone()[0]
            print(f"   User: {db_user}")
            
            # List all tables
            cursor.execute("""
                SELECT table_name 
                FROM information_schema.tables 
                WHERE table_schema='public' 
                AND table_type='BASE TABLE' 
                ORDER BY table_name
            """)
            tables = cursor.fetchall()
            
            print(f"\n📊 Total Tables: {len(tables)}")
            print("\nTables:")
            for table in tables:
                cursor.execute(f"SELECT COUNT(*) FROM {table[0]}")
                count = cursor.fetchone()[0]
                print(f"   - {table[0]:<40} ({count} rows)")
            
            # Check offers specifically
            print("\n" + "=" * 60)
            print("OFFERS TABLE ANALYSIS")
            print("=" * 60)
            
            cursor.execute("SELECT COUNT(*) FROM offers")
            offers_count = cursor.fetchone()[0]
            print(f"\nTotal Offers: {offers_count}")
            
            if offers_count > 0:
                cursor.execute("""
                    SELECT id, name, discount_percentage, apply_to, 
                           is_active, is_featured, start_date, end_date
                    FROM offers 
                    ORDER BY created_at DESC
                """)
                offers = cursor.fetchall()
                print("\nOffers List:")
                for offer in offers:
                    print(f"\n   ID: {offer[0]}")
                    print(f"   Name: {offer[1]}")
                    print(f"   Discount: {offer[2]}%")
                    print(f"   Apply To: {offer[3]}")
                    print(f"   Active: {offer[4]}")
                    print(f"   Featured: {offer[5]}")
                    print(f"   Valid: {offer[6]} to {offer[7]}")
            
            # Check products table
            print("\n" + "=" * 60)
            print("PRODUCTS TABLE ANALYSIS")
            print("=" * 60)
            
            cursor.execute("SELECT COUNT(*) FROM products")
            products_count = cursor.fetchone()[0]
            print(f"\nTotal Products: {products_count}")
            
            if products_count > 0:
                cursor.execute("""
                    SELECT id, name, price, is_active
                    FROM products 
                    LIMIT 5
                """)
                products = cursor.fetchall()
                print("\nSample Products (first 5):")
                for product in products:
                    print(f"   - {product[1]} (₹{product[2]}) - Active: {product[3]}")
            
            print("\n" + "=" * 60)
            print("✅ DATABASE CONNECTION HEALTHY")
            print("=" * 60)
            
    except Exception as e:
        print(f"\n❌ Database Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    check_database()
