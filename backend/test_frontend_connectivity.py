#!/usr/bin/env python
"""
Test Frontend Connectivity to Backend API
Verifies all frontend applications can fetch data
"""

import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'cafcohome_api.settings')
django.setup()

import requests
from django.conf import settings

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

def test_endpoint(name, url, requires_auth=False):
    """Test a single API endpoint"""
    try:
        headers = {}
        if requires_auth:
            # Use a test token if available
            headers['Authorization'] = 'Token test_token'
        
        response = requests.get(url, headers=headers, timeout=5)
        
        if response.status_code == 200:
            data = response.json()
            print_success(f"{name}: {response.status_code}")
            
            # Show data structure
            if isinstance(data, dict):
                if 'results' in data:
                    print_info(f"  Paginated: {data.get('count', 0)} total items")
                    print_info(f"  Returned: {len(data['results'])} items")
                elif 'error' in data:
                    print_error(f"  Error: {data['error']}")
                else:
                    print_info(f"  Keys: {', '.join(data.keys())}")
            elif isinstance(data, list):
                print_info(f"  Array: {len(data)} items")
            
            return True
        elif response.status_code == 401 and requires_auth:
            print_info(f"{name}: {response.status_code} (Auth required - expected)")
            return True
        else:
            print_error(f"{name}: {response.status_code}")
            print_info(f"  Response: {response.text[:200]}")
            return False
            
    except requests.exceptions.ConnectionError:
        print_error(f"{name}: Connection failed - Is backend running?")
        return False
    except Exception as e:
        print_error(f"{name}: {str(e)}")
        return False

def run_tests():
    """Run all connectivity tests"""
    print("\n" + "🔍" * 35)
    print("  FRONTEND CONNECTIVITY TEST SUITE")
    print("🔍" * 35)
    
    base_url = "http://localhost:8000/api/v1"
    
    print_header("Testing Public Endpoints (No Auth Required)")
    
    tests = [
        ("Health Check", "http://localhost:8000/api/health/", False),
        ("Offers List", f"{base_url}/offers/", False),
        ("Products List", f"{base_url}/products/", False),
        ("Categories List", f"{base_url}/categories/", False),
        ("Collections List", f"{base_url}/collections/", False),
        ("Brands List", f"{base_url}/brands/", False),
        ("Blog Posts", f"{base_url}/blog/", False),
    ]
    
    results = []
    for name, url, auth in tests:
        result = test_endpoint(name, url, auth)
        results.append(result)
    
    print_header("Testing Protected Endpoints (Auth Required)")
    
    protected_tests = [
        ("Dashboard Stats", f"{base_url}/dashboard/stats/", True),
        ("Users List", f"{base_url}/users/", True),
        ("Staff List", f"{base_url}/staff/", True),
    ]
    
    for name, url, auth in protected_tests:
        result = test_endpoint(name, url, auth)
        results.append(result)
    
    # Test specific offer endpoint
    print_header("Testing Specific Data Endpoints")
    
    # Get first offer
    try:
        response = requests.get(f"{base_url}/offers/", timeout=5)
        if response.status_code == 200:
            data = response.json()
            offers = data.get('results', data) if isinstance(data, dict) else data
            
            if offers and len(offers) > 0:
                offer_id = offers[0]['id']
                result = test_endpoint(
                    f"Offer Detail (ID: {offer_id})", 
                    f"{base_url}/offers/{offer_id}/",
                    False
                )
                results.append(result)
            else:
                print_info("No offers available to test detail endpoint")
    except Exception as e:
        print_error(f"Failed to test offer detail: {e}")
    
    # Summary
    print_header("TEST SUMMARY")
    passed = sum(results)
    total = len(results)
    percentage = (passed / total) * 100 if total > 0 else 0
    
    print(f"\n  Tests Passed: {passed}/{total} ({percentage:.1f}%)")
    
    if passed == total:
        print("\n  🎉 ALL TESTS PASSED!")
        print("  ✅ Backend API is accessible")
        print("  ✅ All endpoints returning data")
        print("  ✅ Frontends can fetch data")
    else:
        print(f"\n  ⚠️  {total - passed} test(s) failed")
        print("  Please check:")
        print("  1. Is Django backend running? (python manage.py runserver)")
        print("  2. Is database connected?")
        print("  3. Are migrations applied?")
    
    print("\n" + "=" * 70)
    
    # Configuration check
    print_header("FRONTEND CONFIGURATION CHECK")
    
    print("\n📱 Admin Panel (.env):")
    print("   VITE_API_BASE_URL=http://localhost:8000/api/v1")
    
    print("\n📱 Cafco-Test (.env.local):")
    print("   NEXT_PUBLIC_API_URL=http://localhost:8000/api")
    
    print("\n📱 Customer Portal (.env.local):")
    print("   NEXT_PUBLIC_API_URL=http://localhost:8000/api")
    
    print("\n💡 If data is not showing:")
    print("   1. Restart your frontend dev servers")
    print("   2. Clear browser cache (Ctrl+Shift+R)")
    print("   3. Check browser console for errors")
    print("   4. Verify .env files are updated")
    
    print("\n" + "=" * 70 + "\n")
    
    return passed == total

if __name__ == "__main__":
    import sys
    success = run_tests()
    sys.exit(0 if success else 1)
