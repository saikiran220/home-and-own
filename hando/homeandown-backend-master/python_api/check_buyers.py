"""
Script to check existing buyers in database and ensure they can login
Run this to see what buyers exist and their status
"""

import asyncio
import sys
import os

# Add the app directory to the path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.db.supabase_client import db
from app.core.crypto import get_password_hash, verify_password
import datetime as dt

async def check_buyers():
    """Check all buyers in database"""
    print(f"\n{'='*60}")
    print("Checking Buyers in Database")
    print(f"{'='*60}\n")
    
    try:
        # Get all buyers
        buyers = await db.select("users", filters={"user_type": "buyer"})
        
        if not buyers:
            print("❌ No buyers found in database!")
            print("\n💡 You can create a buyer by:")
            print("   1. Using the signup flow in the app")
            print("   2. Running seed_test_data.py script")
            print("   3. Manually inserting into database")
            return
        
        print(f"✅ Found {len(buyers)} buyer(s) in database:\n")
        
        for i, buyer in enumerate(buyers, 1):
            email = buyer.get("email", "N/A")
            status = buyer.get("status", "N/A")
            verification_status = buyer.get("verification_status", "N/A")
            has_password = bool(buyer.get("password_hash") or buyer.get("hashed_password"))
            first_name = buyer.get("first_name", "")
            last_name = buyer.get("last_name", "")
            name = f"{first_name} {last_name}".strip() or email
            
            print(f"{i}. {name}")
            print(f"   Email: {email}")
            print(f"   Status: {status}")
            print(f"   Verification Status: {verification_status}")
            print(f"   Has Password: {'✅' if has_password else '❌'}")
            
            # Check if can login
            if status == "active" and has_password:
                print(f"   Login Status: ✅ Can login")
            elif status != "active":
                print(f"   Login Status: ❌ Cannot login (status is '{status}', needs to be 'active')")
            elif not has_password:
                print(f"   Login Status: ❌ Cannot login (no password set)")
            
            print()
        
        # Show how to activate buyers
        inactive_buyers = [b for b in buyers if b.get("status") != "active"]
        if inactive_buyers:
            print(f"\n⚠️  Found {len(inactive_buyers)} buyer(s) with inactive status:")
            for buyer in inactive_buyers:
                email = buyer.get("email")
                print(f"   - {email} (status: {buyer.get('status')})")
            
            print(f"\n💡 To activate these buyers, run:")
            print(f"   UPDATE users SET status = 'active' WHERE email = '{inactive_buyers[0].get('email')}';")
        
        # Show test credentials if available
        test_buyer = next((b for b in buyers if "test" in b.get("email", "").lower() or "buyer@homeandown.com" == b.get("email", "")), None)
        if test_buyer:
            print(f"\n📋 Test Buyer Credentials:")
            print(f"   Email: {test_buyer.get('email')}")
            print(f"   Password: Check seed_test_data.py (usually 'password123')")
            print(f"   Status: {test_buyer.get('status')}")
        
    except Exception as e:
        print(f"❌ Error checking buyers: {e}")
        import traceback
        print(traceback.format_exc())
        raise

async def activate_buyer(email: str):
    """Activate a buyer so they can login"""
    print(f"\n{'='*60}")
    print(f"Activating Buyer: {email}")
    print(f"{'='*60}\n")
    
    try:
        # Get buyer
        buyers = await db.select("users", filters={"email": email.lower(), "user_type": "buyer"})
        
        if not buyers:
            print(f"❌ Buyer not found: {email}")
            return
        
        buyer = buyers[0]
        user_id = buyer.get("id")
        
        # Update status
        update_data = {
            "status": "active",
            "verification_status": "verified",
            "email_verified": True,
            "updated_at": dt.datetime.utcnow().isoformat()
        }
        
        await db.update("users", update_data, {"id": user_id})
        print(f"✅ Buyer activated successfully!")
        print(f"   Email: {email}")
        print(f"   Status: active")
        print(f"   Verification Status: verified")
        
    except Exception as e:
        print(f"❌ Error activating buyer: {e}")
        import traceback
        print(traceback.format_exc())
        raise

if __name__ == "__main__":
    import sys
    
    if len(sys.argv) > 1:
        # Activate specific buyer
        email = sys.argv[1]
        asyncio.run(activate_buyer(email))
    else:
        # Check all buyers
        asyncio.run(check_buyers())

