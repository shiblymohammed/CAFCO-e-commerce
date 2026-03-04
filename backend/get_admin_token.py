import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'cafcohome_api.settings')
django.setup()

from accounts.models import Staff, StaffToken

print("=" * 60)
print("ADMIN TOKEN INFORMATION")
print("=" * 60)

staff = Staff.objects.first()
if staff:
    token, created = StaffToken.objects.get_or_create(user=staff)
    print(f"\n✅ Admin User Found")
    print(f"   Username: {staff.username}")
    print(f"   Email: {staff.email}")
    print(f"   Role: {staff.role}")
    print(f"   Active: {staff.is_active}")
    print(f"\n🔑 Token: {token.key}")
    print(f"   Created: {'Yes (new)' if created else 'No (existing)'}")
    print(f"\n📋 Use this token in admin panel login")
    print(f"   Or add to localStorage: localStorage.setItem('token', '{token.key}')")
else:
    print("\n❌ No admin user found!")
    print("   Creating default admin...")
    
    staff = Staff.objects.create_user(
        username='admin',
        email='admin@cafcohome.com',
        password='admin123',
        role='admin',
        first_name='Admin',
        last_name='User'
    )
    token = StaffToken.objects.create(user=staff)
    
    print(f"\n✅ Admin Created")
    print(f"   Username: admin")
    print(f"   Password: admin123")
    print(f"   Token: {token.key}")

print("\n" + "=" * 60)
