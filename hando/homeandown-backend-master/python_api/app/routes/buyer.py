from fastapi import APIRouter, HTTPException, Depends, Query, Request
from typing import Optional, List, Dict, Any
from ..db.supabase_client import db
from ..core.security import get_current_user_claims
from ..services.email import send_email
from ..services.templates import booking_email
import datetime as dt
import traceback
import uuid

router = APIRouter()

@router.get("/check-buyers")
async def check_buyers(request: Request):
    """Check all buyers in database (for debugging)"""
    try:
        # Get all buyers
        buyers = await db.select("users", filters={"user_type": "buyer"})
        buyers_list = buyers or []
        
        # Format buyer info (don't expose passwords)
        buyer_info = []
        for buyer in buyers_list:
            buyer_info.append({
                "id": buyer.get("id"),
                "email": buyer.get("email"),
                "first_name": buyer.get("first_name"),
                "last_name": buyer.get("last_name"),
                "status": buyer.get("status"),
                "verification_status": buyer.get("verification_status"),
                "email_verified": buyer.get("email_verified"),
                "has_password": bool(buyer.get("password_hash") or buyer.get("hashed_password")),
                "can_login": buyer.get("status") == "active" and bool(buyer.get("password_hash") or buyer.get("hashed_password"))
            })
        
        return {
            "success": True,
            "total": len(buyer_info),
            "buyers": buyer_info
        }
    except Exception as e:
        print(f"[BUYER] Error checking buyers: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to check buyers: {str(e)}")

@router.get("/dashboard/stats")
async def get_buyer_dashboard_stats(request: Request):
    """Get comprehensive buyer dashboard statistics"""
    try:
        claims = get_current_user_claims(request)
        if not claims:
            raise HTTPException(status_code=401, detail="Not authenticated")
        
        user_id = claims.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        print(f"[BUYER] Fetching dashboard stats for user: {user_id}")
        
        # Get buyer's inquiries
        inquiries = await db.select("inquiries", filters={"user_id": user_id})
        inquiries_list = inquiries or []
        
        # Get buyer's bookings
        bookings = await db.select("bookings", filters={"user_id": user_id})
        bookings_list = bookings or []
        
        # Get saved properties from the saved_properties table
        saved_properties = await db.select("saved_properties", filters={"user_id": user_id})
        saved_properties_list = saved_properties or []
        
        # Calculate stats
        total_inquiries = len(inquiries_list)
        total_bookings = len(bookings_list)
        completed_tours = len([b for b in bookings_list if b.get("status") == "completed"])
        pending_bookings = len([b for b in bookings_list if b.get("status") == "pending"])
        confirmed_bookings = len([b for b in bookings_list if b.get("status") == "confirmed"])
        
        # Get favorite locations from inquiries/bookings
        property_ids = list(set([i.get("property_id") for i in inquiries_list] + [b.get("property_id") for b in bookings_list]))
        favorite_locations = 0
        preferred_property_types = []
        
        if property_ids:
            properties = await db.select("properties", filters={"id": {"in": property_ids}})
            if properties:
                favorite_locations = len(set(p.get("city") for p in properties if p.get("city")))
                preferred_property_types = list(set(p.get("property_type") for p in properties if p.get("property_type")))
        
        stats = {
            "saved_properties": len(saved_properties_list),
            "total_inquiries": total_inquiries,
            "total_bookings": total_bookings,
            "completed_tours": completed_tours,
            "pending_bookings": pending_bookings,
            "confirmed_bookings": confirmed_bookings,
            "favorite_locations": favorite_locations,
            "preferred_property_types": preferred_property_types,
            "response_rate": round((confirmed_bookings / max(total_inquiries, 1)) * 100, 2)
        }
        
        print(f"[BUYER] Dashboard stats calculated: {stats}")
        return {"success": True, "stats": stats}
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"[BUYER] Dashboard stats error: {e}")
        print(f"[BUYER] Full traceback:")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Failed to fetch dashboard stats: {str(e)}")

@router.get("/saved-properties")
async def get_saved_properties(
    request: Request,
    limit: Optional[int] = Query(20),
    offset: Optional[int] = Query(0)
):
    """Get buyer's saved properties"""
    try:
        claims = get_current_user_claims(request)
        if not claims:
            raise HTTPException(status_code=401, detail="Not authenticated")
        
        user_id = claims.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        print(f"[BUYER] Fetching saved properties for user: {user_id}, limit: {limit}, offset: {offset}")
        
        # Get saved properties from saved_properties table, ordered by most recent first
        try:
            saved = await db.select(
                "saved_properties", 
                filters={"user_id": user_id}, 
                limit=limit, 
                offset=offset,
                order_by="saved_at",
                ascending=False
            )
            saved_list = saved or []
            print(f"[BUYER] Found {len(saved_list)} saved property records")
        except Exception as select_error:
            error_msg = str(select_error).lower()
            print(f"[BUYER] Error selecting saved_properties: {select_error}")
            # Check if table doesn't exist
            if any(keyword in error_msg for keyword in ["relation", "table", "does not exist", "not found"]):
                print(f"[BUYER] ERROR: saved_properties table does not exist!")
                print(f"[BUYER] Please run the CREATE_SAVED_PROPERTIES_TABLE.sql migration in Supabase")
                raise HTTPException(
                    status_code=500,
                    detail="saved_properties table does not exist. Please run the database migration."
                )
            raise
        
        if not saved_list:
            print(f"[BUYER] No saved properties found for user: {user_id}")
            return {"success": True, "properties": [], "total": 0}
        
        # Get property IDs (filter out None values and convert to strings for consistency)
        property_ids = [str(s.get("property_id")) for s in saved_list if s.get("property_id")]
        
        if not property_ids:
            print(f"[BUYER] No valid property IDs found in saved properties")
            return {"success": True, "properties": [], "total": 0}
        
        print(f"[BUYER] Fetching {len(property_ids)} property details for IDs: {property_ids[:3]}...")
        
        # Get property details - use 'in' filter with list
        try:
            properties = await db.select("properties", filters={"id": {"in": property_ids}})
            properties_list = properties or []
            print(f"[BUYER] Retrieved {len(properties_list)} property details from database")
        except Exception as prop_error:
            print(f"[BUYER] Error fetching properties: {prop_error}")
            # Try alternative approach - fetch one by one if batch fails
            properties_list = []
            for prop_id in property_ids[:10]:  # Limit to first 10 to avoid too many queries
                try:
                    prop = await db.select("properties", filters={"id": prop_id})
                    if prop and len(prop) > 0:
                        properties_list.extend(prop)
                except Exception as single_error:
                    print(f"[BUYER] Error fetching property {prop_id}: {single_error}")
                    continue
            print(f"[BUYER] Retrieved {len(properties_list)} properties using fallback method")
        
        # Create a map for quick lookup
        property_map = {str(p.get("id")): p for p in properties_list}
        
        # Enhance properties with saved info (notes, saved_at)
        # Maintain order from saved_list (most recent first)
        enhanced_properties = []
        
        for saved_item in saved_list:
            prop_id = saved_item.get("property_id")
            if not prop_id:
                continue
                
            # Try both string and UUID format
            prop_id_str = str(prop_id)
            prop = property_map.get(prop_id_str) or property_map.get(prop_id)
            
            if prop:
                # Create a copy to avoid modifying the original
                enhanced_prop = prop.copy()
                enhanced_prop["is_saved"] = True
                enhanced_prop["saved_at"] = saved_item.get("saved_at")
                enhanced_prop["saved_notes"] = saved_item.get("notes")
                enhanced_properties.append(enhanced_prop)
            else:
                print(f"[BUYER] Warning: Property {prop_id} not found in properties table")
        
        print(f"[BUYER] Returning {len(enhanced_properties)} enhanced saved properties")
        return {"success": True, "properties": enhanced_properties, "total": len(enhanced_properties)}
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"[BUYER] Get saved properties error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch saved properties: {str(e)}")

@router.post("/save-property")
async def save_property(
    request: Request
):
    """Save a property to buyer's favorites"""
    try:
        claims = get_current_user_claims(request)
        if not claims:
            raise HTTPException(status_code=401, detail="Not authenticated")
        
        user_id = claims.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        # Get request data
        data = await request.json()
        property_id = data.get("property_id")
        notes = data.get("notes", "")
        
        if not property_id:
            raise HTTPException(status_code=400, detail="Property ID is required")
        
        print(f"[BUYER] Saving property {property_id} for user: {user_id}")
        
        # Verify property exists
        property_check = await db.select("properties", filters={"id": property_id})
        if not property_check or len(property_check) == 0:
            print(f"[BUYER] Error: Property {property_id} does not exist")
            raise HTTPException(status_code=404, detail=f"Property {property_id} not found")
        
        # Check if property is already saved
        existing_saved = await db.select("saved_properties", filters={"user_id": user_id, "property_id": property_id})
        
        if existing_saved and len(existing_saved) > 0:
            # Property already saved - update notes if provided
            if notes:
                try:
                    await db.update("saved_properties", 
                        {"notes": notes, "updated_at": dt.datetime.utcnow().isoformat()},
                        {"user_id": user_id, "property_id": property_id}
                    )
                except Exception as update_error:
                    print(f"[BUYER] Error updating notes: {update_error}")
            
            print(f"[BUYER] Property {property_id} already saved")
            return {"success": True, "message": "Property already in favorites", "saved": True}
        
        # Property not saved - insert new record
        try:
            # Prepare save data - use minimal required fields
            # Supabase will handle auto-generated fields like id, created_at if they have defaults
            save_data = {
                "user_id": user_id,
                "property_id": property_id,
            }
            
            # Add optional notes field if provided
            if notes:
                save_data["notes"] = notes
            
            print(f"[BUYER] Inserting saved property with data keys: {list(save_data.keys())}")
            print(f"[BUYER] User ID: {user_id}, Property ID: {property_id}")
            
            result = await db.insert("saved_properties", save_data)
            print(f"[BUYER] Property {property_id} saved successfully. Result: {result}")
            return {"success": True, "message": "Property saved to favorites", "saved": True}
        except Exception as insert_error:
            error_msg = str(insert_error)
            error_str_lower = error_msg.lower()
            print(f"[BUYER] Error inserting saved property: {error_msg}")
            print(f"[BUYER] Error type: {type(insert_error)}")
            print(f"[BUYER] Full error details: {repr(insert_error)}")
            
            # Check if it's a duplicate key error (property was saved between check and insert)
            if any(keyword in error_str_lower for keyword in ["duplicate", "unique", "already exists", "violates unique", "constraint", "unique constraint"]):
                print(f"[BUYER] Property {property_id} was already saved (duplicate)")
                return {"success": True, "message": "Property already in favorites", "saved": True}
            
            # Check if it's a column/table not found error
            if any(keyword in error_str_lower for keyword in ["column", "does not exist", "relation", "table", "json could not be generated", "404"]):
                print(f"[BUYER] Database schema issue: {error_msg}")
                # Try without optional fields
                try:
                    minimal_data = {"user_id": user_id, "property_id": property_id}
                    print(f"[BUYER] Retrying with minimal data: {minimal_data}")
                    result = await db.insert("saved_properties", minimal_data)
                    print(f"[BUYER] Property {property_id} saved with minimal data")
                    return {"success": True, "message": "Property saved to favorites", "saved": True}
                except Exception as retry_error:
                    print(f"[BUYER] Retry also failed: {retry_error}")
                    raise HTTPException(
                        status_code=500, 
                        detail=f"Database error: Please check if saved_properties table exists. Error: {error_msg}"
                    )
            
            # Re-raise if it's a different error
            raise HTTPException(status_code=500, detail=f"Failed to save property: {error_msg}")
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"[BUYER] Save property error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to save property: {str(e)}")

@router.delete("/unsave-property/{property_id}")
async def unsave_property(
    property_id: str,
    request: Request
):
    """Remove a property from buyer's favorites"""
    try:
        claims = get_current_user_claims(request)
        if not claims:
            raise HTTPException(status_code=401, detail="Not authenticated")
        
        user_id = claims.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        print(f"[BUYER] Removing property {property_id} from favorites for user: {user_id}")
        
        # Check if property is saved
        existing_saved = await db.select("saved_properties", filters={"user_id": user_id, "property_id": property_id})
        
        if not existing_saved or len(existing_saved) == 0:
            print(f"[BUYER] Property {property_id} is not in favorites for user {user_id}")
            return {"success": True, "message": "Property was not in favorites", "saved": False}
        
        # Delete from saved_properties table
        await db.delete("saved_properties", {"user_id": user_id, "property_id": property_id})
        
        print(f"[BUYER] Property {property_id} removed from favorites successfully")
        return {"success": True, "message": "Property removed from favorites"}
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"[BUYER] Unsave property error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to remove property: {str(e)}")

@router.get("/inquiries")
async def get_buyer_inquiries(
    request: Request,
    status: Optional[str] = Query(None),
    limit: Optional[int] = Query(20),
    offset: Optional[int] = Query(0)
):
    """Get buyer's inquiries"""
    try:
        claims = get_current_user_claims(request)
        if not claims:
            raise HTTPException(status_code=401, detail="Not authenticated")
        
        user_id = claims.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        print(f"[BUYER] Fetching inquiries for user: {user_id}")
        
        # Build filters
        filters = {"user_id": user_id}
        if status:
            filters["status"] = status
        
        # Get inquiries
        inquiries = await db.select("inquiries", filters=filters, limit=limit, offset=offset)
        inquiries_list = inquiries or []
        
        # Enhance inquiries with property details
        enhanced_inquiries = []
        for inquiry in inquiries_list:
            prop_id = inquiry.get("property_id")
            property_data = await db.select("properties", filters={"id": prop_id})
            property_info = property_data[0] if property_data else {}
            
            enhanced_inquiry = {
                **inquiry,
                "property": property_info
            }
            enhanced_inquiries.append(enhanced_inquiry)
        
        print(f"[BUYER] Found {len(enhanced_inquiries)} inquiries")
        return {"success": True, "inquiries": enhanced_inquiries, "total": len(enhanced_inquiries)}
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"[BUYER] Get inquiries error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch inquiries: {str(e)}")

@router.get("/bookings")
async def get_buyer_bookings(
    request: Request,
    status: Optional[str] = Query(None),
    limit: Optional[int] = Query(20),
    offset: Optional[int] = Query(0)
):
    """Get buyer's bookings"""
    try:
        claims = get_current_user_claims(request)
        if not claims:
            raise HTTPException(status_code=401, detail="Not authenticated")
        
        user_id = claims.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        print(f"[BUYER] Fetching bookings for user: {user_id}")
        
        # Build filters
        filters = {"user_id": user_id}
        if status:
            filters["status"] = status
        
        # Get bookings
        bookings = await db.select("bookings", filters=filters, limit=limit, offset=offset)
        bookings_list = bookings or []
        
        # Enhance bookings with property details and filter out sold properties
        enhanced_bookings = []
        for booking in bookings_list:
            prop_id = booking.get("property_id")
            property_data = await db.select("properties", filters={"id": prop_id})
            property_info = property_data[0] if property_data else {}
            
            # Skip bookings for sold properties
            prop_status = (property_info.get('status') or '').lower().strip()
            if prop_status == 'sold':
                print(f"[BUYER] Skipping booking for sold property: {prop_id}")
                continue
            
            enhanced_booking = {
                **booking,
                "property": property_info
            }
            enhanced_bookings.append(enhanced_booking)
        
        print(f"[BUYER] Found {len(enhanced_bookings)} bookings")
        return {"success": True, "bookings": enhanced_bookings, "total": len(enhanced_bookings)}
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"[BUYER] Get bookings error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch bookings: {str(e)}")

@router.post("/bookings/{booking_id}/cancel")
async def cancel_booking(
    booking_id: str,
    request: Request
):
    """Cancel a booking"""
    try:
        claims = get_current_user_claims(request)
        if not claims:
            raise HTTPException(status_code=401, detail="Not authenticated")
        
        user_id = claims.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        # Get request data
        data = await request.json()
        cancellation_reason = data.get("reason", "Cancelled by buyer")
        
        print(f"[BUYER] Cancelling booking {booking_id} for user: {user_id}")
        
        # Verify booking belongs to buyer
        booking_data = await db.select("bookings", filters={"id": booking_id, "user_id": user_id})
        if not booking_data:
            raise HTTPException(status_code=404, detail="Booking not found")
        
        # Update booking status
        update_data = {
            "status": "cancelled",
            "cancellation_reason": cancellation_reason,
            "cancelled_at": dt.datetime.utcnow().isoformat(),
            "updated_at": dt.datetime.utcnow().isoformat()
        }
        
        await db.update("bookings", update_data, {"id": booking_id})
        
        print(f"[BUYER] Booking {booking_id} cancelled successfully")
        return {"success": True, "message": "Booking cancelled successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"[BUYER] Cancel booking error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to cancel booking: {str(e)}")

@router.post("/bookings/{booking_id}/reschedule")
async def reschedule_booking(
    booking_id: str,
    request: Request
):
    """Reschedule a booking"""
    try:
        claims = get_current_user_claims(request)
        if not claims:
            raise HTTPException(status_code=401, detail="Not authenticated")
        
        user_id = claims.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        # Get request data
        data = await request.json()
        new_date = data.get("tour_date")
        notes = data.get("notes", "")
        
        if not new_date:
            raise HTTPException(status_code=400, detail="New tour date is required")
        
        print(f"[BUYER] Rescheduling booking {booking_id} to {new_date} for user: {user_id}")
        
        # Verify booking belongs to buyer
        booking_data = await db.select("bookings", filters={"id": booking_id, "user_id": user_id})
        if not booking_data:
            raise HTTPException(status_code=404, detail="Booking not found")
        
        # Update booking
        update_data = {
            "booking_date": new_date,
            "status": "pending",  # Reset to pending for seller approval
            "notes": notes,
            "updated_at": dt.datetime.utcnow().isoformat()
        }
        
        await db.update("bookings", update_data, {"id": booking_id})
        
        print(f"[BUYER] Booking {booking_id} rescheduled successfully")
        return {"success": True, "message": "Booking rescheduled successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"[BUYER] Reschedule booking error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to reschedule booking: {str(e)}")

@router.get("/visits")
async def get_visit_requests(
    request: Request,
    status: Optional[str] = Query(None),
    limit: Optional[int] = Query(100),
    offset: Optional[int] = Query(0)
):
    """Get buyer's visit requests - checks both visit_requests and bookings tables"""
    try:
        claims = get_current_user_claims(request)
        if not claims:
            raise HTTPException(status_code=401, detail="Not authenticated")
        
        user_id = claims.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        print(f"[BUYER] Fetching visit requests for user: {user_id}, status: {status or 'all'}")
        
        visit_requests = []
        
        # Try to get from visit_requests table first
        try:
            filters = {"user_id": user_id}
            if status:
                filters["status"] = status
            
            visit_requests_data = await db.select("visit_requests", filters=filters, limit=limit, offset=offset)
            if visit_requests_data:
                visit_requests = visit_requests_data
                print(f"[BUYER] Found {len(visit_requests)} visit requests in visit_requests table")
        except Exception as e:
            print(f"[BUYER] visit_requests table not available: {e}")
        
        # If no visit_requests found, fallback to bookings table
        if not visit_requests:
            try:
                filters = {"user_id": user_id}
                if status:
                    filters["status"] = status
                
                bookings_data = await db.select("bookings", filters=filters, limit=limit, offset=offset)
                if bookings_data:
                    # Transform bookings to visit_requests format
                    for booking in bookings_data:
                        visit_request = {
                            "id": booking.get("id"),
                            "user_id": booking.get("user_id"),
                            "property_id": booking.get("property_id"),
                            "agent_id": booking.get("agent_id"),
                            "visit_date": booking.get("booking_date") or booking.get("tour_date"),
                            "start_time": booking.get("booking_time") or booking.get("start_time"),
                            "end_time": booking.get("end_time"),
                            "status": booking.get("status", "pending"),
                            "note": booking.get("notes") or booking.get("note"),
                            "created_at": booking.get("created_at"),
                            "updated_at": booking.get("updated_at"),
                            "cancellation_reason": booking.get("cancellation_reason"),
                            "rating": booking.get("rating"),
                            "feedback": booking.get("feedback"),
                        }
                        visit_requests.append(visit_request)
                    print(f"[BUYER] Found {len(visit_requests)} visit requests in bookings table")
            except Exception as e:
                print(f"[BUYER] Error fetching from bookings table: {e}")
        
        # Enhance visit requests with property details
        enhanced_requests = []
        for visit_request in visit_requests:
            prop_id = visit_request.get("property_id")
            property_info = {}
            
            if prop_id:
                try:
                    property_data = await db.select("properties", filters={"id": prop_id})
                    if property_data:
                        property_info = property_data[0]
                except Exception as e:
                    print(f"[BUYER] Error fetching property {prop_id}: {e}")
            
            # Include property status in the response
            prop_status = (property_info.get('status') or '').lower().strip()
            booking_status = (visit_request.get("status") or "pending").lower().strip()
            
            # Transform to match frontend expected format
            enhanced_request = {
                "id": visit_request.get("id"),
                "property_id": prop_id,
                "property": property_info if property_info else None,
                "visit_date": visit_request.get("visit_date"),
                "start_time": visit_request.get("start_time"),
                "end_time": visit_request.get("end_time"),
                "status": booking_status,
                "note": visit_request.get("note"),
                "agent": None,  # Can be enhanced later
                "rating": visit_request.get("rating"),
                "feedback": visit_request.get("feedback"),
                "cancellation_reason": visit_request.get("cancellation_reason"),
                "created_at": visit_request.get("created_at"),
                "updated_at": visit_request.get("updated_at"),
            }
            
            # Filter logic: If status filter is "pending", include bookings where:
            # 1. Booking status is "pending" OR
            # 2. Property status is "pending" (property awaiting admin approval)
            if status:
                status_lower = status.lower()
                if status_lower == "pending":
                    # Include if booking is pending OR property is pending
                    if booking_status == "pending" or prop_status == "pending":
                        enhanced_requests.append(enhanced_request)
                else:
                    # For other status filters (confirmed, cancelled, completed), 
                    # only match if booking status matches AND property is not pending
                    if booking_status == status_lower and prop_status != "pending":
                        enhanced_requests.append(enhanced_request)
            else:
                # No status filter - return all
                enhanced_requests.append(enhanced_request)
        
        print(f"[BUYER] Returning {len(enhanced_requests)} enhanced visit requests")
        return enhanced_requests
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"[BUYER] Get visit requests error: {e}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Failed to fetch visit requests: {str(e)}")

@router.post("/visits/schedule")
async def schedule_visit(request: Request):
    """Schedule a property visit - sends emails to buyer and agent"""
    try:
        claims = get_current_user_claims(request)
        if not claims:
            raise HTTPException(status_code=401, detail="Not authenticated")
        
        user_id = claims.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        # Get request data
        data = await request.json()
        property_id = data.get("property_id")
        visit_date = data.get("visit_date")
        start_time = data.get("start_time")
        end_time = data.get("end_time")
        note = data.get("note", "")
        
        if not property_id or not visit_date or not start_time or not end_time:
            raise HTTPException(status_code=400, detail="property_id, visit_date, start_time, and end_time are required")
        
        print(f"[BUYER] Scheduling visit for property {property_id} by user: {user_id}")
        
        # Get buyer (user) information
        buyer_data = await db.select("users", filters={"id": user_id})
        if not buyer_data:
            raise HTTPException(status_code=404, detail="Buyer not found")
        
        buyer = buyer_data[0]
        buyer_email = buyer.get("email")
        buyer_name = f"{buyer.get('first_name', '')} {buyer.get('last_name', '')}".strip() or buyer.get("email", "Buyer")
        
        # Get property information
        property_data = await db.select("properties", filters={"id": property_id})
        if not property_data:
            raise HTTPException(status_code=404, detail="Property not found")
        
        property_info = property_data[0]
        property_title = property_info.get("title", f"Property #{property_id}")
        
        # Get agent information (if property has assigned agent)
        agent_id = property_info.get("agent_id")
        agent_email = None
        agent_name = None
        
        if agent_id:
            agent_data = await db.select("users", filters={"id": agent_id, "user_type": "agent"})
            if agent_data:
                agent = agent_data[0]
                agent_email = agent.get("email")
                agent_name = f"{agent.get('first_name', '')} {agent.get('last_name', '')}".strip() or agent.get("email", "Agent")
        
        # Create visit request record
        visit_request_id = str(uuid.uuid4())
        visit_data = {
            "id": visit_request_id,
            "user_id": user_id,
            "property_id": property_id,
            "agent_id": agent_id,
            "visit_date": visit_date,
            "start_time": start_time,
            "end_time": end_time,
            "status": "pending",
            "note": note,
            "created_at": dt.datetime.utcnow().isoformat(),
            "updated_at": dt.datetime.utcnow().isoformat()
        }
        
        # Insert visit request (try visit_requests table first, fallback to bookings)
        try:
            await db.insert("visit_requests", visit_data)
            print(f"[BUYER] Visit request created in visit_requests table: {visit_request_id}")
        except Exception as e:
            print(f"[BUYER] visit_requests table not found, using bookings table: {e}")
            # Fallback to bookings table
            booking_data = {
                "id": visit_request_id,
                "user_id": user_id,
                "property_id": property_id,
                "booking_date": visit_date,
                "booking_time": start_time,
                "status": "pending",
                "notes": note,
                "created_at": dt.datetime.utcnow().isoformat(),
                "updated_at": dt.datetime.utcnow().isoformat()
            }
            await db.insert("bookings", booking_data)
            print(f"[BUYER] Visit request created in bookings table: {visit_request_id}")
        
        # Format time for display
        time_desc = f"{start_time.split(':')[0]}:{start_time.split(':')[1]} - {end_time.split(':')[0]}:{end_time.split(':')[1]}"
        
        # Send email to buyer
        try:
            buyer_subject, buyer_html = booking_email(
                to_owner=False,
                customer_name=buyer_name,
                property_details=property_info,
                property_id=property_id,
                time_desc=time_desc,
                is_owner=False
            )
            
            email_result = await send_email(to=buyer_email, subject=buyer_subject, html=buyer_html)
            if email_result.get("status") == "sent":
                print(f"[BUYER] ✅ Sent confirmation email to buyer: {buyer_email}")
            else:
                print(f"[BUYER] ⚠️ Failed to send email to buyer: {email_result.get('error', 'Unknown error')}")
        except Exception as email_error:
            print(f"[BUYER] Error sending email to buyer: {email_error}")
            print(traceback.format_exc())
        
        # Send email to agent (if agent exists)
        if agent_email and agent_id:
            try:
                agent_subject, agent_html = booking_email(
                    to_owner=True,
                    customer_name=buyer_name,
                    property_details=property_info,
                    property_id=property_id,
                    time_desc=time_desc,
                    is_owner=False
                )
                
                email_result = await send_email(to=agent_email, subject=agent_subject, html=agent_html)
                if email_result.get("status") == "sent":
                    print(f"[BUYER] ✅ Sent notification email to agent: {agent_email}")
                else:
                    print(f"[BUYER] ⚠️ Failed to send email to agent: {email_result.get('error', 'Unknown error')}")
            except Exception as email_error:
                print(f"[BUYER] Error sending email to agent: {email_error}")
                print(traceback.format_exc())
        else:
            print(f"[BUYER] No agent assigned to property {property_id}, skipping agent email")
        
        print(f"[BUYER] Visit request {visit_request_id} scheduled successfully")
        return {
            "success": True,
            "message": "Visit request scheduled successfully",
            "visit_request_id": visit_request_id,
            "data": visit_data
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"[BUYER] Schedule visit error: {e}")
        print(f"[BUYER] Full traceback:")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Failed to schedule visit: {str(e)}")
