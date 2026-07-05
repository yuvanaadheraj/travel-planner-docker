
from flask import Flask, jsonify, request
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId
from model import (
    user_model, destination_model, trip_model, booking_model,
    activity_model, review_model, payment_model
)
import json
import os
from groq import Groq
import requests
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

# 🔗 Connect to MongoDB
client = MongoClient(os.getenv("MONGO_URI"))
db = client[os.getenv("MONGO_DB_NAME", "travel_planner")]

# 🤖 Groq AI Client Configuration
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
AI_MODEL = os.getenv("AI_MODEL", "llama-3.1-8b-instant")
ai_client = None

# 🌦️ Weather API Key
OPENWEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY")

# 🖼️ Unsplash API Key
UNSPLASH_API_KEY = os.getenv("UNSPLASH_API_KEY")

try:
    if GROQ_API_KEY and GROQ_API_KEY.startswith("gsk_"):
        ai_client = Groq(api_key=GROQ_API_KEY)
        print(f"✅ Groq AI Client Initialized with model: {AI_MODEL}.")
    else:
        print("❌ Invalid Groq API key format detected.")
except Exception as e:
    print(f"❌ Error initializing Groq client: {e}")
    ai_client = None

# Helper: Convert ObjectId to String
def convert_id(data):
    if "_id" in data:
        data["_id"] = str(data["_id"])
    return data

# Helper: Fetch Image from Unsplash
def get_destination_image(destination_name):
    if not UNSPLASH_API_KEY:
        print("⚠️ Unsplash API key is not set. Skipping image fetch.")
        return None, None
    
    url = "https://api.unsplash.com/search/photos"
    params = {
        'query': f"{destination_name} travel",
        'per_page': 1,
        'client_id': UNSPLASH_API_KEY
    }
    try:
        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()
        if data and data['results']:
            result = data['results'][0]
            image_url = result['urls']['regular']
            user = result['user']
            attribution = f"Photo by <a href='{user['links']['html']}' target='_blank'>{user['name']}</a> on <a href='https://unsplash.com/?utm_source=travel_planner&utm_medium=referral' target='_blank'>Unsplash</a>"
            return image_url, attribution
    except requests.exceptions.RequestException as e:
        print(f"Unsplash API Error for '{destination_name}': {e}")
    except (KeyError, IndexError) as e:
        print(f"Error parsing Unsplash response for '{destination_name}': {e}")
    return None, None

@app.route("/")
def home():
    return jsonify({"message": "Travel Itinerary Planner Backend Running!"})

# Collections Mapping
collections = {
    "users": (user_model, db.users),
    "destinations": (destination_model, db.destinations),
    "trips": (trip_model, db.trips),
    "bookings": (booking_model, db.bookings),
    "activities": (activity_model, db.activities),
    "reviews": (review_model, db.reviews),
    "payments": (payment_model, db.payments)
}

# --- AI Endpoints (Itinerary Generation is FIXED) ---
@app.route("/generate_itinerary", methods=["POST"])
def generate_itinerary():
    if not ai_client: return jsonify({"error": "AI service is unavailable."}), 503
    data = request.json
    destination = data.get("destination")
    duration = data.get("duration")
    if not destination or not duration: return jsonify({"error": "Destination and duration are required"}), 400
    
    system_prompt = "You are an expert travel agent. Your task is to generate a detailed, day-by-day itinerary. The output MUST be a single JSON object with a key 'itinerary' containing an array of daily plans. Do NOT include any introductory or explanatory text, only the raw JSON object. The top-level structure MUST be: {\"itinerary\": [...]}}"
    user_prompt = f"Generate a {duration}-day itinerary for {destination}. Budget: {data.get('budget', 'moderate')}. Interests: {data.get('interests', 'sightseeing, food, relaxation')}. JSON Structure Requirement for the array elements: {{\"day_number\": 1, \"theme\": \"Arrival and Exploration\", \"activities\": [\"Activity 1 description\", \"Activity 2 description\"]}}"
    
    try:
        response = ai_client.chat.completions.create(model=AI_MODEL, messages=[{"role": "system", "content": system_prompt}, {"role": "user", "content": user_prompt}], response_format={"type": "json_object"})
        itinerary_text = response.choices[0].message.content.strip()
        
        # FIX: Parse the JSON string from the AI before sending it to the frontend
        parsed_itinerary = json.loads(itinerary_text)
        
        return jsonify({
            "itinerary_json": parsed_itinerary, # Send the parsed Python object
            "destination_name": destination,
            "duration": duration
        })
    except Exception as e:
        print(f"Groq Itinerary Generation Error: {e}")
        return jsonify({"error": f"Failed to generate itinerary. AI Service Error: {e}"}), 500

@app.route("/predict_budget", methods=["POST"])
def predict_budget():
    if not ai_client: return jsonify({"error": "AI service is unavailable."}), 503
    data = request.json
    if not data.get("destination") or not data.get("duration"): return jsonify({"error": "Destination and duration are required"}), 400
    system_prompt = "You are a travel finance expert specializing in Indian travel. Your task is to generate a realistic budget prediction. The output MUST be a single JSON object. All monetary values MUST be in Indian Rupees (INR). The JSON structure: {\"total_budget\": <int>, \"currency\": \"INR\", \"breakdown\": [{\"category\": \"<string>\", \"amount\": <int>, \"details\": \"<string>\"}], \"summary\": \"<string>\"}. The \"Contingency\" should be about 10-15% of the subtotal."
    user_prompt = f"Generate a budget prediction in INR for a {data.get('duration')}-day trip to {data.get('destination')} for {data.get('travelers', 1)} traveler(s) with a '{data.get('travel_style', 'Mid-range')}' travel style."
    try:
        response = ai_client.chat.completions.create(model=AI_MODEL, messages=[{"role": "system", "content": system_prompt}, {"role": "user", "content": user_prompt}], response_format={"type": "json_object"})
        return jsonify(json.loads(response.choices[0].message.content.strip()))
    except Exception as e:
        return jsonify({"error": f"Failed to predict budget. AI Service Error: {e}"}), 500

@app.route("/chat", methods=["POST"])
def chat():
    if not ai_client: return jsonify({"error": "AI service is unavailable."}), 503
    data = request.json
    if not data.get("message"): return jsonify({"error": "Message is required"}), 400
    system_prompt = "You are a helpful and friendly travel assistant for the 'Travel Planner' app. Your goal is to answer user questions about travel destinations, planning tips, budget advice, and activity suggestions. Keep your answers concise, informative, and encouraging. Use markdown for formatting if it helps clarity (like lists or bolding)."
    try:
        response = ai_client.chat.completions.create(model=AI_MODEL, messages=[{"role": "system", "content": system_prompt}, {"role": "user", "content": data.get("message")}], temperature=0.7, max_tokens=250)
        return jsonify({"reply": response.choices[0].message.content.strip()})
    except Exception as e:
        return jsonify({"error": "Failed to get a response from the AI assistant."}), 500

# --- Helper Endpoints (Unchanged) ---
def geocode_location(location_name):
    url, params, headers = "https://nominatim.openstreetmap.org/search", {'q': location_name, 'format': 'json', 'limit': 1}, {'User-Agent': 'TravelPlannerApp/1.0'}
    try:
        response = requests.get(url, params=params, headers=headers, timeout=10)
        response.raise_for_status()
        data = response.json()
        if data: return {"lat": float(data[0].get('lat')), "lon": float(data[0].get('lon'))}
    except requests.exceptions.RequestException as e: print(f"Nominatim Geocoding Error: {e}")
    return None

@app.route("/weather_forecast", methods=["GET"])
def weather_forecast():
    destination_name = request.args.get("destination")
    if not destination_name: return jsonify({"error": "Destination is required"}), 400
    if not OPENWEATHER_API_KEY: return jsonify({"error": "Weather service is not configured."}), 503
    coords = geocode_location(destination_name)
    if not coords: return jsonify({"error": f"Could not find coordinates for: {destination_name}"}), 404
    url, params = "https://api.openweathermap.org/data/2.5/forecast", {'lat': coords['lat'], 'lon': coords['lon'], 'appid': OPENWEATHER_API_KEY, 'units': 'metric'}
    try:
        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()
        weather_data, daily_forecasts = response.json(), {}
        for forecast in weather_data.get('list', []):
            date_key = forecast['dt_txt'].split(' ')[0]
            if date_key not in daily_forecasts: daily_forecasts[date_key] = {'temps': [], 'weather_entries': []}
            daily_forecasts[date_key]['temps'].append(forecast['main']['temp'])
            if '12:00:00' in forecast['dt_txt']: daily_forecasts[date_key]['main_weather'] = forecast['weather'][0]
        summary = [{'date': date, 'temp_min': round(min(data['temps'])), 'temp_max': round(max(data['temps'])), 'description': data.get('main_weather', weather_data['list'][0]['weather'][0]).get('description').title(), 'icon': data.get('main_weather', weather_data['list'][0]['weather'][0]).get('icon')} for date, data in daily_forecasts.items() if data['temps']]
        return jsonify(summary[:5])
    except requests.exceptions.RequestException as e:
        return jsonify({"error": "Failed to connect to the weather service."}), 503
    except (KeyError, IndexError) as e:
        return jsonify({"error": "Failed to parse weather data."}), 500

@app.route("/find_route", methods=["POST"])
def find_route():
    data = request.json
    dep_str, dest_str = data.get("departure"), data.get("destination")
    if not dep_str or not dest_str: return jsonify({"error": "Departure and destination are required"}), 400
    dep_coords, dest_coords = geocode_location(dep_str), geocode_location(dest_str)
    if not dep_coords: return jsonify({"error": f"Could not find coordinates for departure: {dep_str}"}), 404
    if not dest_coords: return jsonify({"error": f"Could not find coordinates for destination: {dest_str}"}), 404
    url = f"http://router.project-osrm.org/route/v1/driving/{dep_coords['lon']},{dep_coords['lat']};{dest_coords['lon']},{dest_coords['lat']}"
    try:
        response = requests.get(url, params={'overview': 'full', 'geometries': 'geojson'}, timeout=10)
        response.raise_for_status()
        route_data = response.json()
        if route_data.get('code') != 'Ok' or not route_data.get('routes'): return jsonify({"error": "Could not find a route."}), 404
        route_info = route_data['routes'][0]
        return jsonify({"departure": dep_coords, "destination": dest_coords, "route": [[c[1], c[0]] for c in route_info['geometry']['coordinates']], "distance_km": round(route_info['distance'] / 1000, 2), "duration_seconds": route_info['duration']})
    except requests.exceptions.RequestException as e: return jsonify({"error": "Failed to connect to the routing service."}), 503
    except (KeyError, IndexError) as e: return jsonify({"error": "Failed to parse route data."}), 500

# --- CRUD Operations (Unchanged) ---
@app.route("/<collection>", methods=["POST"])
def create_item(collection):
    if collection not in collections: return jsonify({"error": "Invalid collection"}), 400
    model, col = collections[collection]
    data = request.json
    if collection == "destinations":
        image_url, attribution = get_destination_image(data.get("name"))
        data['image_url'] = image_url
        data['attribution'] = attribution
    
    item_data = model(data)
    result = col.insert_one(item_data)
    return jsonify({"message": f"{collection[:-1].capitalize()} added", "id": str(result.inserted_id)})

@app.route("/<collection>", methods=["GET"])
def read_items(collection):
    if collection in collections:
        _, col = collections[collection]
        return jsonify([convert_id(item) for item in col.find()])
    return jsonify({"error": "Invalid collection"}), 400

@app.route("/<collection>/<id>", methods=["PUT"])
def update_item(collection, id):
    if collection not in collections: return jsonify({"error": "Invalid collection"}), 400
    _, col = collections[collection]
    data = request.json

    if collection == "destinations":
        current_doc = col.find_one({"_id": ObjectId(id)})
        if current_doc and data.get("name") != current_doc.get("name"):
            image_url, attribution = get_destination_image(data.get("name"))
            data['image_url'] = image_url
            data['attribution'] = attribution
            
    col.update_one({"_id": ObjectId(id)}, {"$set": data})
    return jsonify({"message": f"{collection[:-1].capitalize()} updated"})

@app.route("/<collection>/<id>", methods=["DELETE"])
def delete_item(collection, id):
    if collection in collections:
        _, col = collections[collection]
        col.delete_one({"_id": ObjectId(id)})
        return jsonify({"message": f"{collection[:-1].capitalize()} deleted"})
    return jsonify({"error": "Invalid collection"}), 400

if __name__ == "__main__":
    print("🚀 Starting Travel Itinerary Planner Backend...")
    app.run(debug=True, use_reloader=False, host='0.0.0.0', port=5000)

