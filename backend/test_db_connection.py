#!/usr/bin/env python
"""
Comprehensive PostgreSQL Database Connection Test
Tests all aspects of database connectivity and operations
"""

import os
import sys
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'cafcohome_api.settings')
django.setup()

from django.db import connection, connections
from django.core.exceptions import ImproperlyConfigured
from django.conf import settings
import psycopg

def print_header(text):
    print("\n" + "=" * 70)
    print(f"  {text}")
    print("=" * 70)

def print_success(text):
    print(f"✅ {text}")

def print_error(text):
    print(f"❌ {text}")

def print_info(text):
    print(f"ℹ️  {text}")

def test_database_settings():
    """Test 1: Verify database settings are properly configured"""
    print_header("TEST 1: Database Settings Configuration")
    
    try:
        db_config = settings.DATABASES['default']
        print_success("Database settings loaded successfully")
        print_info(f"Engine: {db_config['ENGINE']}")
        print_info(f"Database: {db_config['NAME']}")
        print_info(f"User: {db_config['USER']}")
        print_info(f"Host: {db_config['HOST']}")
        print_info(f"Port: {db_config['PORT']}")
        return True
    except Exception as e:
        print_error(f"Failed to load database settings: {e}")
        return False

def test_basic_connection():
    """Test 2: Test basic database connection"""
    print_header("TEST 2: Basic Database Connection")
    
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            result = cursor.fetchone()
            if result[0] == 1:
                print_success("Basic connection test passed")
                return True
            else:
                print_error("Unexpected result from basic query")
                return False
    except Exception as e:
        print_error(f"Connection failed: {e}")
        return False

def test_database_version():
    """Test 3: Check PostgreSQL version"""
    print_header("TEST 3: PostgreSQL Version Check")
    
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT version();")
            version = cursor.fetchone()[0]
            print_success("PostgreSQL version retrieved")
            print_info(f"Version: {version}")
            return True
    except Exception as e:
        print_error(f"Failed to get version: {e}")
        return False

def test_database_info():
    """Test 4: Get database information"""
    print_header("TEST 4: Database Information")
    
    try:
        with connection.cursor() as cursor:
            # Current database
            cursor.execute("SELECT current_database();")
            db_name = cursor.fetchone()[0]
            print_success(f"Current database: {db_name}")
            
            # Current user
            cursor.execute("SELECT current_user;")
            db_user = cursor.fetchone()[0]
            print_success(f"Current user: {db_user}")
            
            # Database size
            cursor.execute(f"SELECT pg_size_pretty(pg_database_size('{db_name}'));")
            db_size = cursor.fetchone()[0]
            print_success(f"Database size: {db_size}")
            
            # Connection count
            cursor.execute("SELECT count(*) FROM pg_stat_activity;")
            conn_count = cursor.fetchone()[0]
            print_success(f"Active connections: {conn_count}")
            
            return True
    except Exception as e:
        print_error(f"Failed to get database info: {e}")
        return False

def test_tables_exist():
    """Test 5: Verify all required tables exist"""
    print_header("TEST 5: Table Existence Check")
    
    required_tables = [
        'offers', 'products', 'categories', 'collections', 'brands',
        'users', 'staff', 'orders', 'order_items', 'blog_posts'
    ]
    
    try:
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT table_name 
                FROM information_schema.tables 
                WHERE table_schema='public' 
                AND table_type='BASE TABLE'
            """)
            existing_tables = [row[0] for row in cursor.fetchall()]
            
            all_exist = True
            for table in required_tables:
                if table in existing_tables:
                    print_success(f"Table '{table}' exists")
                else:
                    print_error(f"Table '{table}' is missing")
                    all_exist = False
            
            return all_exist
    except Exception as e:
        print_error(f"Failed to check tables: {e}")
        return False

def test_crud_operations():
    """Test 6: Test CRUD operations"""
    print_header("TEST 6: CRUD Operations Test")
    
    try:
        from offers.models import Offer
        from django.utils import timezone
        from datetime import timedelta
        
        # READ
        offers_count = Offer.objects.count()
        print_success(f"READ: Found {offers_count} offers")
        
        # CREATE (test only, will rollback)
        test_offer = Offer(
            name="Test Offer - DELETE ME",
            description="This is a test offer",
            discount_percentage=10,
            apply_to='product',
            start_date=timezone.now(),
            end_date=timezone.now() + timedelta(days=7),
            is_active=False,
            is_featured=False
        )
        test_offer.save()
        print_success(f"CREATE: Test offer created with ID {test_offer.id}")
        
        # UPDATE
        test_offer.description = "Updated description"
        test_offer.save()
        print_success("UPDATE: Test offer updated")
        
        # DELETE
        test_offer.delete()
        print_success("DELETE: Test offer deleted")
        
        return True
    except Exception as e:
        print_error(f"CRUD operations failed: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_foreign_keys():
    """Test 7: Test foreign key relationships"""
    print_header("TEST 7: Foreign Key Relationships")
    
    try:
        with connection.cursor() as cursor:
            # Check foreign key constraints
            cursor.execute("""
                SELECT 
                    tc.table_name, 
                    kcu.column_name,
                    ccu.table_name AS foreign_table_name,
                    ccu.column_name AS foreign_column_name
                FROM information_schema.table_constraints AS tc
                JOIN information_schema.key_column_usage AS kcu
                    ON tc.constraint_name = kcu.constraint_name
                JOIN information_schema.constraint_column_usage AS ccu
                    ON ccu.constraint_name = tc.constraint_name
                WHERE tc.constraint_type = 'FOREIGN KEY'
                AND tc.table_name IN ('offers', 'products', 'orders', 'order_items')
                ORDER BY tc.table_name
            """)
            
            fks = cursor.fetchall()
            if fks:
                print_success(f"Found {len(fks)} foreign key constraints")
                for fk in fks[:5]:  # Show first 5
                    print_info(f"  {fk[0]}.{fk[1]} -> {fk[2]}.{fk[3]}")
                return True
            else:
                print_error("No foreign keys found")
                return False
    except Exception as e:
        print_error(f"Foreign key check failed: {e}")
        return False

def test_indexes():
    """Test 8: Check database indexes"""
    print_header("TEST 8: Database Indexes")
    
    try:
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT 
                    tablename,
                    indexname,
                    indexdef
                FROM pg_indexes
                WHERE schemaname = 'public'
                AND tablename IN ('offers', 'products', 'categories')
                ORDER BY tablename, indexname
            """)
            
            indexes = cursor.fetchall()
            if indexes:
                print_success(f"Found {len(indexes)} indexes")
                for idx in indexes[:5]:  # Show first 5
                    print_info(f"  {idx[0]}: {idx[1]}")
                return True
            else:
                print_error("No indexes found")
                return False
    except Exception as e:
        print_error(f"Index check failed: {e}")
        return False

def test_transactions():
    """Test 9: Test transaction support"""
    print_header("TEST 9: Transaction Support")
    
    try:
        from django.db import transaction
        from offers.models import Offer
        from django.utils import timezone
        from datetime import timedelta
        
        initial_count = Offer.objects.count()
        
        # Test rollback
        try:
            with transaction.atomic():
                test_offer = Offer.objects.create(
                    name="Transaction Test",
                    description="Should be rolled back",
                    discount_percentage=5,
                    apply_to='product',
                    start_date=timezone.now(),
                    end_date=timezone.now() + timedelta(days=1),
                    is_active=False,
                    is_featured=False
                )
                # Force rollback
                raise Exception("Intentional rollback")
        except Exception:
            pass
        
        final_count = Offer.objects.count()
        
        if initial_count == final_count:
            print_success("Transaction rollback works correctly")
            return True
        else:
            print_error("Transaction rollback failed")
            return False
    except Exception as e:
        print_error(f"Transaction test failed: {e}")
        return False

def test_query_performance():
    """Test 10: Basic query performance"""
    print_header("TEST 10: Query Performance")
    
    try:
        import time
        from offers.models import Offer
        
        # Test simple query
        start = time.time()
        offers = list(Offer.objects.all())
        end = time.time()
        query_time = (end - start) * 1000
        
        print_success(f"Query executed in {query_time:.2f}ms")
        
        if query_time < 1000:  # Less than 1 second
            print_success("Query performance is good")
            return True
        else:
            print_error("Query performance is slow")
            return False
    except Exception as e:
        print_error(f"Performance test failed: {e}")
        return False

def test_connection_pooling():
    """Test 11: Connection pooling"""
    print_header("TEST 11: Connection Pooling")
    
    try:
        # Get connection info
        conn = connections['default']
        print_success(f"Connection alias: {conn.alias}")
        print_info(f"Connection settings: {conn.settings_dict['ENGINE']}")
        
        # Test multiple connections
        with connection.cursor() as cursor1:
            with connection.cursor() as cursor2:
                cursor1.execute("SELECT 1")
                cursor2.execute("SELECT 2")
                print_success("Multiple cursors work correctly")
        
        return True
    except Exception as e:
        print_error(f"Connection pooling test failed: {e}")
        return False

def run_all_tests():
    """Run all database tests"""
    print("\n" + "🔍" * 35)
    print("  POSTGRESQL DATABASE CONNECTION TEST SUITE")
    print("🔍" * 35)
    
    tests = [
        test_database_settings,
        test_basic_connection,
        test_database_version,
        test_database_info,
        test_tables_exist,
        test_crud_operations,
        test_foreign_keys,
        test_indexes,
        test_transactions,
        test_query_performance,
        test_connection_pooling,
    ]
    
    results = []
    for test in tests:
        try:
            result = test()
            results.append(result)
        except Exception as e:
            print_error(f"Test crashed: {e}")
            results.append(False)
    
    # Summary
    print_header("TEST SUMMARY")
    passed = sum(results)
    total = len(results)
    percentage = (passed / total) * 100
    
    print(f"\n  Tests Passed: {passed}/{total} ({percentage:.1f}%)")
    
    if passed == total:
        print("\n  🎉 ALL TESTS PASSED! Database connection is perfect!")
        print("  ✅ PostgreSQL database is fully operational")
        print("  ✅ No errors detected")
        print("  ✅ Ready for production use")
    else:
        print(f"\n  ⚠️  {total - passed} test(s) failed")
        print("  Please review the errors above")
    
    print("\n" + "=" * 70 + "\n")
    
    return passed == total

if __name__ == "__main__":
    success = run_all_tests()
    sys.exit(0 if success else 1)
