"""
Script to create a test buyer user for development/testing
Run this script to create a test buyer account that can be used for login
"""

import asyncio
import sys
import os

# Add the app directory to the path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.db.supabase_client import db
from app.core.crypto import get_password_hash
import datetime as dt
import uuid

async def create_test_buyer():
    """Create a test buyer user"""
    test_email = "buyer@test.com"
    test_password = "Test@123"
    
    print(f"\n{'='*60}")
    print("Creating Test Buyer User")
    print(f"{'='*60}")
    print(f"Email: {test_email}")
    print(f"Password: {test_password}")
    print(f"{'='*60}\n")
    
    try:
        # Check if user already exists
        existing_users = await db.select("users", filters={"email": test_email.lower()})
        
        if existing_users:
            print(f"⚠️  User already exists: {test_email}")
            user = existing_users[0]
            
            # Update password and status to ensure it's active
            user_id = user.get("id")
            print(f"📝 Updating existing user: {user_id}")
            
            update_data = {
                "password_hash": get_password_hash(test_password),
                "status": "active",
                "verification_status": "verified",
                "email_verified": True,
                "updated_at": dt.datetime.utcnow().isoformat()
            }
            
            await db.update("users", update_data, {"id": user_id})
            print(f"✅ User updated successfully!")
            print(f"\n📋 Login Credentials:")
            print(f"   Email: {test_email}")
            print(f"   Password: {test_password}")
            print(f"   Status: active")
            return
        
        # Create new user
        user_id = str(uuid.uuid4())
        now_utc = dt.datetime.now(dt.timezone.utc).isoformat()
        
        user_data = {
            "id": user_id,
            "email": test_email.lower(),
            "password_hash": get_password_hash(test_password),
            "first_name": "Test",
            "last_name": "Buyer",
            "phone_number": "1234567890",
            "user_type": "buyer",
            "status": "active",  # Set to active so user can login
            "verification_status": "verified",
            "email_verified": True,
            "created_at": now_utc,
            "updated_at": now_utc
        }
        
        await db.insert("users", user_data)
        print(f"✅ Test buyer user created successfully!")
        print(f"\n📋 Login Credentials:")
        print(f"   Email: {test_email}")
        print(f"   Password: {test_password}")
        print(f"   User ID: {user_id}")
        print(f"   Status: active")
        print(f"\n💡 You can now use these credentials to login!")
        
    except Exception as e:
        print(f"❌ Error creating test buyer: {e}")
        import traceback
        print(traceback.format_exc())
        raise

if __name__ == "__main__":
    asyncio.run(create_test_buyer())

