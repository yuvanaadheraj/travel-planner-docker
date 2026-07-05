
from datetime import datetime

# =============== USERS =================
def user_model(data):
    return {
        "name": data.get("name"),
        "email": data.get("email"),
        "phone": data.get("phone"),
        "created_at": datetime.utcnow()
    }

# =============== DESTINATIONS (UPDATED) =================
def destination_model(data):
    return {
        "name": data.get("name"),
        "country": data.get("country"),
        "city": data.get("city"),
        "description": data.get("description"),
        "best_time_to_visit": data.get("best_time_to_visit"),
        "image_url": data.get("image_url"), 
        "attribution": data.get("attribution"), # New field for photo credit
        "created_at": datetime.utcnow()
    }

# =============== TRIPS (Itinerary) - UPDATED FOR MULTIPLE USERS =================
def trip_model(data):
    return {
        "user_ids": data.get("user_ids", []),
        "title": data.get("title"),
        "destination_id": data.get("destination_id"),
        "start_date": data.get("start_date"),
        "end_date": data.get("end_date"),
        "budget": data.get("budget"),
        "status": data.get("status", "planned"),
        "itinerary_json": data.get("itinerary_json", "[]"),
        "created_at": datetime.utcnow()
    }

# =============== BOOKINGS =================
def booking_model(data):
    return {
        "trip_id": data.get("trip_id"),
        "booking_type": data.get("booking_type"),
        "amount": data.get("amount"),
        "status": data.get("status", "pending"),
        "created_at": datetime.utcnow()
    }

# =============== ACTIVITIES =================
def activity_model(data):
    return {
        "trip_id": data.get("trip_id"),
        "activity_name": data.get("activity_name"),
        "activity_date": data.get("activity_date"),
        "location": data.get("location"),
        "latitude": data.get("latitude"),
        "longitude": data.get("longitude"),
        "created_at": datetime.utcnow()
    }

# =============== REVIEWS =================
def review_model(data):
    return {
        "trip_id": data.get("trip_id"),
        "user_id": data.get("user_id"),
        "rating": data.get("rating"),
        "comment": data.get("comment"),
        "created_at": datetime.utcnow()
    }

# =============== PAYMENTS =================
def payment_model(data):
    return {
        "booking_id": data.get("booking_id"),
        "amount": data.get("amount"),
        "payment_method": data.get("payment_method"),
        "status": data.get("status", "completed"),
        "created_at": datetime.utcnow()
    }

