# ✈️ Travel Itinerary Planner

<p align="center">

![Python](https://img.shields.io/badge/Python-3.11-blue?logo=python)
![Flask](https://img.shields.io/badge/Flask-Backend-black?logo=flask)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green?logo=mongodb)
![Docker](https://img.shields.io/badge/Docker-Containerized-2496ED?logo=docker)
![Groq](https://img.shields.io/badge/Groq-Llama%203.1-orange)
![HTML](https://img.shields.io/badge/HTML5-E34F26?logo=html5)
![CSS](https://img.shields.io/badge/CSS3-1572B6?logo=css3)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow?logo=javascript)

</p>

> 🚀 AI-powered travel planning platform that generates personalized itineraries, predicts trip budgets, provides weather forecasts, recommends destinations, and estimates travel routes using modern web technologies.

---

# ✨ Features

✅ AI-powered itinerary generation using Groq LLaMA 3.1

✅ Budget prediction in INR

✅ 5-day weather forecast

✅ Route planning using OpenStreetMap & OSRM

✅ Destination images using Unsplash API

✅ Trip management system

✅ User management

✅ Booking management

✅ Activities & reviews

✅ Payments management

✅ Responsive frontend

✅ Dockerized deployment

---

# 🛠 Tech Stack

| Category | Technologies |
|----------|--------------|
| Frontend | HTML, CSS, JavaScript |
| Backend | Flask (Python) |
| Database | MongoDB Atlas |
| AI | Groq LLaMA 3.1 |
| APIs | OpenWeatherMap, Unsplash, OpenStreetMap (OSRM) |
| Deployment | Docker & Docker Compose |

---

# 📂 Project Structure

```
travel-planner-docker/
│
├── backend/
│   ├── app.py
│   ├── model.py
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/
│   ├── index.html
│   ├── script.js
│   ├── forms.js
│   ├── styles.css
│   └── Dockerfile
│
├── screenshots/
│
├── docker-compose.yml
├── .env.example
├── README.md
└── .gitignore
```

---

# 📸 Screenshots

## 🏠 Home Page

![Home](screenshots/home.png)

---

## 🤖 AI Itinerary Generator

![AI](screenshots/itinerary.png)

---

## 💰 Budget Prediction

![Budget](screenshots/budget.png)

---

## 🌤 Weather Forecast

![Weather](screenshots/weather.png)

---

## 🗺 Route Planner

![Route](screenshots/route.png)

---

# ⚙️ Installation

## 1️⃣ Clone Repository

```bash
git clone https://github.com/<your-username>/travel-planner-docker.git

cd travel-planner-docker
```

---

## 2️⃣ Create Environment File

```bash
cp .env.example .env
```

Fill the values:

```env
MONGO_URI=

MONGO_DB_NAME=

GROQ_API_KEY=

AI_MODEL=llama-3.1-8b-instant

OPENWEATHER_API_KEY=

UNSPLASH_API_KEY=
```

---

## 3️⃣ Run with Docker

```bash
docker-compose up --build
```

Frontend

```
http://localhost:8080
```

Backend

```
http://localhost:5000
```

---

## 4️⃣ Run without Docker

Install backend dependencies

```bash
cd backend

pip install -r requirements.txt

python app.py
```

Open

```
frontend/index.html
```

---

# 🌐 API Overview

| Endpoint | Description |
|----------|-------------|
| `/users` | Manage users |
| `/trips` | Manage trips |
| `/destinations` | Destination management |
| `/bookings` | Booking management |
| `/activities` | Activity management |
| `/reviews` | Reviews |
| `/payments` | Payments |
| `/itinerary` | AI itinerary generation |
| `/budget` | Budget prediction |
| `/weather` | Weather forecast |
| `/route` | Route planner |

---

# 🔐 Environment Variables

| Variable | Description |
|----------|-------------|
| MONGO_URI | MongoDB Atlas URI |
| MONGO_DB_NAME | Database Name |
| GROQ_API_KEY | Groq API Key |
| AI_MODEL | LLaMA Model |
| OPENWEATHER_API_KEY | Weather API |
| UNSPLASH_API_KEY | Unsplash API |

---

# 🚀 Future Improvements

- 🔹 JWT Authentication
- 🔹 User Login & Signup
- 🔹 Email Notifications
- 🔹 Google Maps Integration
- 🔹 Expense Tracking
- 🔹 Hotel Recommendations
- 🔹 Flight Recommendations
- 🔹 Admin Dashboard

---

# 🐳 Docker

Build

```bash
docker-compose build
```

Run

```bash
docker-compose up
```

Stop

```bash
docker-compose down
```

---

# 👨‍💻 Author

**Yuvan Aadheraj K**

---

# ⭐ If you found this project useful, consider giving it a Star!