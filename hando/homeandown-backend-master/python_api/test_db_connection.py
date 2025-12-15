#!/usr/bin/env python3
"""
Test Database Connection and Property Storage
"""
import asyncio
import sys
from app.db.supabase_client import db

async def test_database():
    print("=" * 60)
    print("Database Connection & Property Storage Test")
    print("=" * 60)
    print()
    
    # Test 1: Check database connection
    print("1. Testing database connection...")
    try:
        # Try to query a simple table
        users = await db.select("users", limit=1)
        print(f"   ✅ Database connection successful!")
        print(f"   ✅ Found {len(users)} user(s) in database")
    except Exception as e:
        print(f"   ❌ Database connection failed: {e}")
        return False
    
    print()
    
    # Test 2: Check properties table exists
    print("2. Checking properties table...")
    try:
        properties = await db.select("properties", limit=1)
        print(f"   ✅ Properties table exists!")
        print(f"   ✅ Found {len(properties)} property/properties in database")
    except Exception as e:
        print(f"   ❌ Properties table check failed: {e}")
        return False
    
    print()
    
    # Test 3: Get total property count
    print("3. Counting total properties...")
    try:
        all_properties = await db.select("properties")
        total_count = len(all_properties)
        print(f"   ✅ Total properties in database: {total_count}")
        
        if total_count > 0:
            # Show sample property
            sample = all_properties[0]
            print(f"   Sample property:")
            print(f"     - ID: {sample.get('id', 'N/A')}")
            print(f"     - Title: {sample.get('title', 'N/A')}")
            print(f"     - Type: {sample.get('property_type', 'N/A')}")
            print(f"     - Status: {sample.get('status', 'N/A')}")
            print(f"     - Verified: {sample.get('verified', 'N/A')}")
            print(f"     - City: {sample.get('city', 'N/A')}")
    except Exception as e:
        print(f"   ❌ Failed to count properties: {e}")
        return False
    
    print()
    
    # Test 4: Check property statuses
    print("4. Analyzing property statuses...")
    try:
        all_properties = await db.select("properties")
        statuses = {}
        verified_count = 0
        pending_count = 0
        
        for prop in all_properties:
            status = prop.get('status', 'unknown')
            statuses[status] = statuses.get(status, 0) + 1
            if prop.get('verified'):
                verified_count += 1
            if status == 'pending':
                pending_count += 1
        
        print(f"   Property status breakdown:")
        for status, count in statuses.items():
            print(f"     - {status}: {count}")
        print(f"   Verified properties: {verified_count}")
        print(f"   Pending approval: {pending_count}")
    except Exception as e:
        print(f"   ⚠️  Failed to analyze statuses: {e}")
    
    print()
    print("=" * 60)
    print("✅ Database test completed successfully!")
    print("=" * 60)
    return True

if __name__ == "__main__":
    try:
        result = asyncio.run(test_database())
        sys.exit(0 if result else 1)
    except KeyboardInterrupt:
        print("\n❌ Test interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n❌ Test failed with error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

