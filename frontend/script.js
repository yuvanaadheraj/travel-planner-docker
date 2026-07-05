
// API Configuration
const API_BASE_URL = 'http://localhost:5000';

// Global State
let currentUser = null;
let currentSection = 'dashboard';
window.appData = {}; // Initialize global data container
let map = null; // Variable to hold the Leaflet map instance

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});
// Initialize Application
function initializeApp() {
    setupNavigation();
    testServerConnection();
    loadAllData();
    setupEventListeners();
    showLoading();
    setTimeout(() => {
        hideLoading();
    }, 1000);
}

// Test Server Connection
async function testServerConnection() {
    try {
        const response = await fetch(`${API_BASE_URL}/`);
        if (response.ok) {
            showToast('Connected to server successfully!', 'success');
        } else {
            showToast('Server responded with error', 'error');
        }
    } catch (error) {
        showToast('Cannot connect to server. Check Flask backend is running.', 'error');
    }
}

// Setup Event Listeners
function setupEventListeners() {
    document.querySelectorAll('.nav-link').forEach(link => link.addEventListener('click', handleNavigation));
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
    document.querySelectorAll('.nav-link').forEach(link => link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    }));
    const routeFinderForm = document.getElementById('route-finder-form');
    if (routeFinderForm) routeFinderForm.addEventListener('submit', handleFindRoute);
    setupChatbotEventListeners();
}

// Navigation Handler
function handleNavigation(e) {
    e.preventDefault();
    const section = e.target.closest('.nav-link').dataset.section;
    if (section && section !== currentSection) {
        showSection(section);
        currentSection = section;
        document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
        e.target.closest('.nav-link').classList.add('active');
    }
}

// Show Section & Load Data
function showSection(sectionName) {
    document.querySelectorAll('.content-section').forEach(section => section.classList.remove('active'));
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
        switch(sectionName) {
            case 'dashboard': loadDashboard(); break;
            case 'trips': loadTrips(); break;
            case 'destinations': loadDestinations(); break;
            case 'users': loadUsers(); break;
            case 'bookings': loadBookings(); break;
            case 'activities': loadActivities(); break;
            case 'reviews': loadReviews(); break;
            case 'payments': loadPayments(); break;
        }
    }
}

// API Functions
async function apiCall(endpoint, method = 'GET', data = null) {
    try {
        const options = { method, headers: { 'Content-Type': 'application/json' } };
        if (data) options.body = JSON.stringify(data);
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        if (!response.ok) {
            const errorText = await response.text();
            let errorMsg;
            try { errorMsg = JSON.parse(errorText).error; } catch { errorMsg = errorText; }
            throw new Error(errorMsg || `HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        showToast(`${error.message}`, 'error');
        throw error;
    }
}

// Load All Data
async function loadAllData() {
    try {
        showLoading();
        const [users, trips, destinations, bookings, activities, reviews, payments] = await Promise.all([
            apiCall('/users'), apiCall('/trips'), apiCall('/destinations'),
            apiCall('/bookings'), apiCall('/activities'), apiCall('/reviews'), apiCall('/payments')
        ]);
        window.appData = { users, trips, destinations, bookings, activities, reviews, payments };
        
        // After all data is loaded, refresh the currently active section
        showSection(currentSection);

    } catch (error) {
        console.error('Failed to load initial data:', error);
    } finally {
        hideLoading();
    }
}

// Dashboard Functions
function loadDashboard() {
    if (window.appData.trips) {
        updateDashboardStats(window.appData.users, window.appData.trips, window.appData.destinations, window.appData.bookings);
        updateRecentActivity();
    }
}
function updateDashboardStats(users, trips, destinations, bookings) {
    document.getElementById('total-users').textContent = users?.length || 0;
    document.getElementById('total-trips').textContent = trips?.length || 0;
    document.getElementById('total-destinations').textContent = destinations?.length || 0;
    document.getElementById('total-bookings').textContent = bookings?.length || 0;
}
function updateRecentActivity() {
    const activityList = document.getElementById('recent-activity-list');
    const activities = [];
    if (window.appData && window.appData.trips) {
        const recentTrips = window.appData.trips.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 3);
        recentTrips.forEach(trip => {
            activities.push({ icon: 'fas fa-map-marked-alt', title: `New Trip: ${trip.title}`, description: `Created on ${formatDate(trip.created_at)}`, time: trip.created_at });
        });
    }
    activities.sort((a, b) => new Date(b.time) - new Date(a.time));
    activityList.innerHTML = activities.slice(0, 5).map(activity => `<div class="activity-item"><div class="activity-icon"><i class="${activity.icon}"></i></div><div class="activity-content"><h4>${activity.title}</h4><p>${activity.description}</p></div></div>`).join('');
}

// --- Chatbot Logic (Unchanged) ---
function setupChatbotEventListeners() {
    const chatbotToggleBtn = document.getElementById('chatbot-toggle-btn');
    const closeChatbotBtn = document.getElementById('close-chatbot');
    const chatbotContainer = document.getElementById('chatbot-container');
    const chatbotForm = document.getElementById('chatbot-form');
    chatbotToggleBtn.addEventListener('click', () => { chatbotContainer.classList.toggle('active'); chatbotToggleBtn.classList.toggle('active'); });
    closeChatbotBtn.addEventListener('click', () => { chatbotContainer.classList.remove('active'); chatbotToggleBtn.classList.remove('active'); });
    chatbotForm.addEventListener('submit', handleChatbotSubmit);
}
async function handleChatbotSubmit(event) {
    event.preventDefault();
    const input = document.getElementById('chatbot-input');
    const message = input.value.trim();
    if (!message) return;
    appendMessage(message, 'user');
    input.value = '';
    showTypingIndicator();
    try {
        const response = await apiCall('/chat', 'POST', { message });
        removeTypingIndicator();
        appendMessage(response.reply, 'ai');
    } catch (error) {
        removeTypingIndicator();
        appendMessage("Sorry, I'm having trouble connecting. Please try again later.", 'ai-error');
    }
}
function appendMessage(message, sender) {
    const chatbotBody = document.getElementById('chatbot-body');
    const messageDiv = document.createElement('div');
    messageDiv.className = `chatbot-message ${sender}`;
    message = message.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<li>$1</li>');
    messageDiv.innerHTML = `<p>${message}</p>`;
    chatbotBody.appendChild(messageDiv);
    chatbotBody.scrollTop = chatbotBody.scrollHeight;
}
function showTypingIndicator() {
    const chatbotBody = document.getElementById('chatbot-body');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'chatbot-message ai typing-indicator';
    typingDiv.innerHTML = `<p><span></span><span></span><span></span></p>`;
    chatbotBody.appendChild(typingDiv);
    chatbotBody.scrollTop = chatbotBody.scrollHeight;
}
function removeTypingIndicator() {
    const typingIndicator = document.querySelector('.typing-indicator');
    if (typingIndicator) typingIndicator.remove();
}

// --- Route Planner & Map Logic (Unchanged) ---
async function handleFindRoute(event) {
    event.preventDefault();
    const departure = document.getElementById('departure-location').value.trim();
    const destination = document.getElementById('destination-location').value.trim();
    const routeInfoContainer = document.getElementById('route-info-container');
    routeInfoContainer.innerHTML = '';
    if (!departure || !destination) {
        showToast('Please enter both departure and destination.', 'error');
        return;
    }
    showLoading();
    try {
        const result = await apiCall('/find_route', 'POST', { departure, destination });
        if (map) {
            map.eachLayer(layer => { if (layer instanceof L.Marker || layer instanceof L.Polyline) map.removeLayer(layer); });
            const { route, departure: depCoords, destination: destCoords, distance_km, duration_seconds } = result;
            const routePolyline = L.polyline(route, { color: '#667eea', weight: 5, opacity: 0.8 }).addTo(map);
            const startIcon = L.icon({ iconUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="%2340c057" stroke="white" stroke-width="2"><path d="M16 32s-10-10-10-18c0-5.523 4.477-10 10-10s10 4.477 10 10c0 8-10 18-10 18z"/><circle cx="16" cy="14" r="4" fill="white"/></svg>', iconSize: [32, 32], iconAnchor: [16, 32], popupAnchor: [0, -28] });
            const endIcon = L.icon({ iconUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="%23ff6b6b" stroke="white" stroke-width="2"><path d="M16 32s-10-10-10-18c0-5.523 4.477-10 10-10s10 4.477 10 10c0 8-10 18-10 18z"/><rect x="13" y="11" width="6" height="6" fill="white"/></svg>', iconSize: [32, 32], iconAnchor: [16, 32], popupAnchor: [0, -28] });
            L.marker([depCoords.lat, depCoords.lon], { icon: startIcon }).addTo(map).bindPopup(`<b>Departure:</b><br>${departure}`).openPopup();
            L.marker([destCoords.lat, destCoords.lon], { icon: endIcon }).addTo(map).bindPopup(`<b>Destination:</b><br>${destination}`);
            map.fitBounds(routePolyline.getBounds(), { padding: [50, 50] });
            displayRouteInfo(distance_km, duration_seconds);
            showToast('Route found successfully!', 'success');
        }
    } catch (error) {
        console.error("Route finding failed:", error);
    } finally {
        hideLoading();
    }
}
function displayRouteInfo(distanceKm, durationSeconds) {
    const routeInfoContainer = document.getElementById('route-info-container');
    const drivingTime = formatDuration(durationSeconds);
    const busTimeSeconds = (distanceKm / 60) * 3600;
    const busTime = formatDuration(busTimeSeconds);
    const trainTimeSeconds = (distanceKm / 80) * 3600;
    const trainTime = formatDuration(trainTimeSeconds);
    routeInfoContainer.innerHTML = `
        <div class="route-summary"><i class="fas fa-road"></i><span>Total Distance: <strong>${distanceKm} km</strong></span></div>
        <div class="travel-times">
            <div class="time-card"><i class="fas fa-car"></i><div><p>By Car</p><strong>${drivingTime}</strong></div></div>
            <div class="time-card"><i class="fas fa-bus"></i><div><p>By Bus</p><strong>~ ${busTime}</strong></div></div>
            <div class="time-card"><i class="fas fa-train"></i><div><p>By Train</p><strong>~ ${trainTime}</strong></div></div>
        </div>`;
}
function formatDuration(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    let result = '';
    if (hours > 0) result += `${hours}h `;
    if (minutes > 0 || hours === 0) result += `${minutes}m`;
    return result.trim();
}
function loadActivities() {
    if (!map && document.getElementById('map-container')) {
        try {
            map = L.map('map-container').setView([20, 77], 5);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
        } catch(e) { console.error("Leaflet map initialization failed:", e); showToast('Could not load the map.', 'error'); }
    }
}

// --- Modal & Form Logic ---
function showModal(title, formHTML, onSubmit) {
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modal-title');
    const modalForm = document.getElementById('modal-form');
    modalTitle.textContent = title;
    const noSubmitActions = ['Itinerary for:', 'Weather Forecast', 'AI Budget Predictor'];
    const submitButtonVisible = !noSubmitActions.some(action => title.includes(action));
    modalForm.innerHTML = formHTML + `<div class="form-actions" style="margin-top: 20px; display: flex; gap: 10px; justify-content: flex-end;"><button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button><button type="submit" class="btn btn-primary" id="modal-submit-button" style="display: ${submitButtonVisible ? 'inline-flex' : 'none'};">Save</button></div>`;
    modal.style.display = 'block';
    
    modalForm.onsubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData(modalForm);
        let data = {};
        formData.forEach((value, key) => {
            if (!data[key]) { data[key] = value; return; }
            if (!Array.isArray(data[key])) { data[key] = [data[key]]; }
            data[key].push(value);
        });

        ['budget', 'amount', 'latitude', 'longitude', 'duration', 'rating', 'travelers'].forEach(key => { if (data[key] && typeof data[key] === 'string' && data[key].trim() !== '') data[key] = parseFloat(data[key]); });
        
        if (title.includes('AI Itinerary')) await generateAITrip(data);
        else if (title.includes('AI Budget Predictor')) await handlePredictBudget(data);
        else { await onSubmit(data); await loadAllData(); }
    };
}
function closeModal() { document.getElementById('modal').style.display = 'none'; }

// --- FORM DISPLAY FUNCTIONS ---
function showTripForm(id=null) { showModal(id ? 'Edit Trip' : 'Add New Trip', generateTripForm(id), async (data) => { await apiCall(id ? `/trips/${id}` : '/trips', id ? 'PUT' : 'POST', data); showToast(`Trip ${id ? 'updated' : 'created'}!`, 'success'); }); }
function showDestinationForm(id=null) { showModal(id ? 'Edit Destination' : 'Add New Destination', generateDestinationForm(id), async (data) => { await apiCall(id ? `/destinations/${id}` : '/destinations', id ? 'PUT' : 'POST', data); showToast(`Destination ${id ? 'updated' : 'created'}!`, 'success'); }); }
function showUserForm(id=null) { showModal(id ? 'Edit User' : 'Add New User', generateUserForm(id), async (data) => { await apiCall(id ? `/users/${id}` : '/users', id ? 'PUT' : 'POST', data); showToast(`User ${id ? 'updated' : 'created'}!`, 'success'); }); }
function showBookingForm(id=null) { showModal(id ? 'Edit Booking' : 'Add New Booking', generateBookingForm(id), async (data) => { await apiCall(id ? `/bookings/${id}` : '/bookings', id ? 'PUT' : 'POST', data); showToast(`Booking ${id ? 'updated' : 'created'}!`, 'success'); }); }
function showReviewForm(id=null) { showModal(id ? 'Edit Review' : 'Add New Review', generateReviewForm(id), async (data) => { await apiCall(id ? `/reviews/${id}` : '/reviews', id ? 'PUT' : 'POST', data); showToast(`Review ${id ? 'updated' : 'created'}!`, 'success'); }); }
function showPaymentForm(id=null) { showModal(id ? 'Edit Payment' : 'Add New Payment', generatePaymentForm(id), async (data) => { await apiCall(id ? `/payments/${id}` : '/payments', id ? 'PUT' : 'POST', data); showToast(`Payment ${id ? 'updated' : 'created'}!`, 'success'); }); }

// --- AI & Weather Functions ---
function showAIGeneratorForm() {
    showModal('AI Itinerary Generator', generateAITripForm(), async ()=>{});
    const submitBtn = document.getElementById('modal-submit-button');
    submitBtn.style.display = 'inline-flex';
    submitBtn.textContent = 'Generate Itinerary';
}

async function generateAITrip(formData) {
    const outputDiv = document.getElementById('ai-itinerary-output');
    outputDiv.innerHTML = `<div class="activity-item"><p><i class="fas fa-robot"></i> Generating itinerary...</p></div>`;
    const submitButton = document.getElementById('modal-submit-button');
    submitButton.textContent = 'Generating...';
    submitButton.disabled = true;
    try {
        const result = await apiCall('/generate_itinerary', 'POST', formData);
        
        // FIX: The backend now sends a proper object, so no more JSON.parse()
        const itinerary_object = result.itinerary_json;
        let itinerary_list;
        
        if (Array.isArray(itinerary_object)) {
            itinerary_list = itinerary_object;
        } else if (itinerary_object && itinerary_object.itinerary && Array.isArray(itinerary_object.itinerary)) {
            itinerary_list = itinerary_object.itinerary;
        } else {
            throw new Error("AI returned an unexpected itinerary format.");
        }

        let itineraryHTML = '<h4>Generated Itinerary Preview:</h4>';
        itineraryHTML += itinerary_list.map(day => `<div class="activity-item" style="border-left: 4px solid #667eea; margin-top: 10px;"><div class="activity-content"><h4>Day ${day.day_number}: ${day.theme}</h4><ul>${day.activities.map(act => `<li>${act}</li>`).join('')}</ul></div></div>`).join('');
        
        // FIX: Stringify the object here for storage in the save function
        const savePayload = { 
            formData, 
            itinerary_json: JSON.stringify(itinerary_list), 
            destination_name: result.destination_name, 
            duration: result.duration 
        };

        itineraryHTML += `<div style="margin-top: 20px; text-align: right;"><button type="button" class="btn btn-success" onclick='saveAITrip(${JSON.stringify(savePayload)})'><i class="fas fa-save"></i> Save Trip</button></div>`;
        outputDiv.innerHTML = itineraryHTML;
        showToast('Itinerary generated!', 'success');
    } catch(e) {
        showToast(e.message, 'error');
    } finally {
        submitButton.textContent = 'Generate Itinerary';
        submitButton.disabled = false;
    }
}

async function saveAITrip(payload) {
    showLoading();
    try {
        const { formData, itinerary_json, destination_name, duration } = payload;
        const defaultUser = window.appData?.users[0];
        if (!defaultUser) throw new Error('Add at least one user before saving an AI trip!');
        
        let destination = window.appData.destinations.find(d => d.name.toLowerCase() === destination_name.toLowerCase());
        if (!destination) {
            const destData = { name: destination_name, country: destination_name.split(',').pop()?.trim() || 'Unknown', city: destination_name.split(',')[0]?.trim() || destination_name, description: `AI-generated for a trip.` };
            const newDest = await apiCall('/destinations', 'POST', destData);
            await loadAllData(); 
            destination = window.appData.destinations.find(d => d._id === newDest.id);
        }
        
        const tripData = {
            user_ids: [defaultUser._id],
            title: `AI Trip: ${destination_name} (${duration} days)`,
            destination_id: destination._id,
            start_date: new Date().toISOString().split('T')[0],
            end_date: new Date(new Date().setDate(new Date().getDate() + parseInt(duration))).toISOString().split('T')[0],
            budget: null,
            status: 'planned',
            itinerary_json,
        };
        
        await apiCall('/trips', 'POST', tripData);
        await loadAllData();
        closeModal();
        showToast('AI Trip saved successfully!', 'success');
        
    } catch (error) { 
        showToast(`Failed to save AI trip: ${error.message}`, 'error');
    } finally { 
        hideLoading(); 
    }
}
function showTripItinerary(tripId) {
    const trip = window.appData.trips.find(t => t._id === tripId);
    if (!trip || !trip.itinerary_json || trip.itinerary_json === '[]') return;
    const itinerary = JSON.parse(trip.itinerary_json);
    let itineraryHTML = itinerary.map(day => `<div class="activity-item" style="border-left: 4px solid #667eea;"><div class="activity-content"><h4>Day ${day.day_number}: ${day.theme}</h4><ul>${day.activities.map(act => `<li>${act}</li>`).join('')}</ul></div></div>`).join('');
    showModal(`Itinerary for: ${trip.title}`, itineraryHTML, () => {});
}
async function showWeatherForecast(destinationName) {
    const modalTitle = `Weather Forecast for ${destinationName}`;
    const initialHTML = `<div class="weather-loading"><div class="spinner" style="position:relative;margin:auto;"></div><p style="text-align:center;margin-top:15px;">Fetching forecast...</p></div>`;
    showModal(modalTitle, initialHTML, () => {});
    document.getElementById('modal-form').querySelector('.form-actions').style.display = 'none';
    try {
        const forecastData = await apiCall(`/weather_forecast?destination=${encodeURIComponent(destinationName)}`);
        if (forecastData && forecastData.length > 0) {
            let forecastHTML = '<div class="weather-forecast-grid">';
            forecastData.forEach(day => {
                const date = new Date(day.date);
                date.setMinutes(date.getMinutes() + date.getTimezoneOffset()); 
                const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'short' });
                forecastHTML += `<div class="weather-day-card"><h4>${dayOfWeek}</h4><img src="https://openweathermap.org/img/wn/${day.icon}@2x.png" alt="${day.description}" title="${day.description}"><div class="temp"><strong>${day.temp_max}°</strong> / ${day.temp_min}°</div><p class="description">${day.description}</p></div>`;
            });
            forecastHTML += '</div>';
            document.getElementById('modal-form').innerHTML = forecastHTML;
        } else { document.getElementById('modal-form').innerHTML = '<p style="text-align:center;">Could not retrieve weather forecast.</p>'; }
    } catch (error) {
        document.getElementById('modal-form').innerHTML = `<p style="text-align:center; color: #c53030;">${error.message || 'Failed to fetch weather data.'}</p>`;
    }
}
function showBudgetPredictorForm() {
    showModal('AI Budget Predictor', generateBudgetPredictorForm(), async ()=>{});
    const submitBtn = document.getElementById('modal-submit-button');
    submitBtn.style.display = 'inline-flex';
    submitBtn.textContent = 'Predict Budget';
}
async function handlePredictBudget(formData) {
    const outputDiv = document.getElementById('budget-prediction-output');
    outputDiv.innerHTML = `<div class="weather-loading"><div class="spinner" style="position:relative;margin:auto;"></div><p style="text-align:center;margin-top:15px;">Predicting budget...</p></div>`;
    const submitButton = document.getElementById('modal-submit-button');
    submitButton.textContent = 'Predicting...';
    submitButton.disabled = true;
    try {
        const result = await apiCall('/predict_budget', 'POST', formData);
        let resultHTML = `<div class="budget-result-summary">${result.summary}</div><div class="total-budget"><span>Total Estimated Budget</span><span class="amount">₹${result.total_budget.toLocaleString('en-IN')}</span></div><h4>Budget Breakdown:</h4><div class="budget-breakdown">`;
        result.breakdown.forEach(item => {
            const percentage = (item.amount / result.total_budget * 100).toFixed(1);
            resultHTML += `<div class="breakdown-item"><div class="item-header"><span class="category">${item.category}</span><span class="amount">₹${item.amount.toLocaleString('en-IN')}</span></div><div class="progress-bar-container"><div class="progress-bar" style="width: ${percentage}%;"></div></div><p class="details">${item.details}</p></div>`;
        });
        resultHTML += `</div>`;
        outputDiv.innerHTML = resultHTML;
        showToast('Budget prediction complete!', 'success');
    } catch (error) {
         outputDiv.innerHTML = `<p style="text-align:center; color: #c53030;">${error.message}</p>`;
    } finally {
        submitButton.textContent = 'Predict Budget';
        submitButton.disabled = false;
    }
}

// --- DATA DISPLAY & LOAD FUNCTIONS ---
function loadTrips() { displayTrips(window.appData.trips, window.appData.destinations, window.appData.users); }
function loadDestinations() { displayDestinations(window.appData.destinations); }
function loadUsers() { displayUsers(window.appData.users); }
function loadBookings() { displayBookings(window.appData.bookings, window.appData.trips); }
function loadReviews() { displayReviews(window.appData.reviews, window.appData.trips, window.appData.users); }
function loadPayments() { displayPayments(window.appData.payments, window.appData.bookings); }

// FIX: Rewritten for robustness
function displayTrips(trips, destinations, users) {
    const tripsGrid = document.getElementById('trips-grid');
    if (!tripsGrid) return; 

    if (!Array.isArray(trips) || !Array.isArray(destinations) || !Array.isArray(users)) {
        tripsGrid.innerHTML = `<div class="empty-state"><p>Error: Could not load required data to display trips.</p></div>`;
        return;
    }

    if (trips.length === 0) {
        tripsGrid.innerHTML = `<div class="empty-state"><p>No trips yet. Add one to get started!</p></div>`;
        return;
    }

    let tripsHTML = '';
    for (const trip of trips) {
        try {
            const dest = destinations.find(d => d._id === trip.destination_id);
            const itineraryBtn = (trip.itinerary_json && trip.itinerary_json !== '[]') ? `<button class="btn btn-success" onclick="showTripItinerary('${trip._id}')"><i class="fas fa-route"></i> View Plan</button>` : '';
            
            const participants = (trip.user_ids || []).map(userId => users.find(u => u._id === userId)).filter(Boolean);
            const participantsHTML = `<div class="participants-container">
                ${participants.map(p => `<div class="participant-avatar" title="${p.name}">${p.name.charAt(0).toUpperCase()}</div>`).join('')}
            </div>`;

            tripsHTML += `<div class="trip-card">
                        <div class="card-header">
                            <div>
                                <h3>${trip.title || 'Untitled Trip'}</h3>
                                <p>${dest ? dest.name : 'Unknown Destination'}</p>
                            </div>
                            <span class="card-status status-${trip.status}">${trip.status}</span>
                        </div>
                        <div class="card-content">
                            <p><i class="fas fa-calendar"></i> ${formatDate(trip.start_date)} - ${formatDate(trip.end_date)}</p>
                            <p><i class="fas fa-rupee-sign"></i> Budget: ${trip.budget ? `₹${Number(trip.budget).toLocaleString('en-IN')}` : 'N/A'}</p>
                            <div class="participants-section">
                                <i class="fas fa-users"></i>
                                ${participantsHTML}
                            </div>
                        </div>
                        <div class="card-actions">
                            ${itineraryBtn}
                            <button class="btn btn-secondary" onclick="editTrip('${trip._id}')"><i class="fas fa-edit"></i></button>
                            <button class="btn btn-danger" onclick="deleteTrip('${trip._id}')"><i class="fas fa-trash"></i></button>
                        </div>
                    </div>`;
        } catch (error) {
            console.error(`Failed to render trip card for trip ID: ${trip._id}`, error);
        }
    }
    tripsGrid.innerHTML = tripsHTML;
}


function displayDestinations(destinations) {
    const grid = document.getElementById('destinations-grid');
    grid.innerHTML = (destinations || []).map(dest => {
        const imageUrl = dest.image_url || `https://placehold.co/400x300/667eea/ffffff?text=${encodeURIComponent(dest.name)}`;
        const attributionHTML = dest.attribution ? `<div class="image-attribution">${dest.attribution}</div>` : '';
        return `<div class="destination-card">
                    <div class="destination-card-image" style="background-image: url('${imageUrl}');">
                        ${attributionHTML}
                    </div>
                    <div class="destination-card-content">
                        <h3>${dest.name}</h3>
                        <p>${dest.city}, ${dest.country}</p>
                    </div>
                    <div class="card-actions">
                        <button class="btn btn-info" onclick="showWeatherForecast('${dest.name}, ${dest.country}')"><i class="fas fa-cloud-sun"></i></button>
                        <button class="btn btn-secondary" onclick="editDestination('${dest._id}')"><i class="fas fa-edit"></i></button>
                        <button class="btn btn-danger" onclick="deleteDestination('${dest._id}')"><i class="fas fa-trash"></i></button>
                    </div>
                </div>`;
    }).join('') || `<div class="empty-state"><p>No destinations added.</p></div>`;
}
function displayUsers(users) {
    document.getElementById('users-table-body').innerHTML = (users || []).map(user => `<tr><td>${user.name}</td><td>${user.email}</td><td>${user.phone || 'N/A'}</td><td>${formatDate(user.created_at)}</td><td><button class="btn btn-secondary btn-sm" onclick="editUser('${user._id}')"><i class="fas fa-edit"></i></button><button class="btn btn-danger btn-sm" onclick="deleteUser('${user._id}')"><i class="fas fa-trash"></i></button></td></tr>`).join('');
}
function displayBookings(bookings, trips) {
    document.getElementById('bookings-grid').innerHTML = (bookings || []).map(b => { const trip = (trips || []).find(t => t._id === b.trip_id); return `<div class="booking-card"><div class="card-header"><div><h3>${b.booking_type}</h3><p>${trip ? trip.title : ''}</p></div><span>₹${b.amount.toLocaleString('en-IN')}</span></div><div class="card-actions"><button class="btn btn-secondary" onclick="editBooking('${b._id}')"><i class="fas fa-edit"></i></button><button class="btn btn-danger" onclick="deleteBooking('${b._id}')"><i class="fas fa-trash"></i></button></div></div>`; }).join('') || `<div class="empty-state"><p>No bookings found.</p></div>`;
}
function displayReviews(reviews, trips, users) {
    document.getElementById('reviews-grid').innerHTML = (reviews || []).map(r => { const trip = (trips || []).find(t => t._id === r.trip_id); const user = (users || []).find(u => u._id === r.user_id); return `<div class="review-card"><div class="card-header"><div><h3>${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</h3><p>By ${user ? user.name : ''} for ${trip ? trip.title : ''}</p></div></div><div class="card-content"><p>${r.comment}</p></div><div class="card-actions"><button class="btn btn-secondary" onclick="editReview('${r._id}')"><i class="fas fa-edit"></i></button><button class="btn btn-danger" onclick="deleteReview('${r._id}')"><i class="fas fa-trash"></i></button></div></div>`; }).join('') || `<div class="empty-state"><p>No reviews yet.</p></div>`;
}
function displayPayments(payments, bookings) {
    document.getElementById('payments-grid').innerHTML = (payments || []).map(p => { const booking = (bookings || []).find(b => b._id === p.booking_id); return `<div class="payment-card"><div class="card-header"><div><h3>₹${p.amount.toLocaleString('en-IN')}</h3><p>${p.payment_method}</p></div><span class="card-status status-${p.status}">${p.status}</span></div><div class="card-actions"><button class="btn btn-secondary" onclick="editPayment('${p._id}')"><i class="fas fa-edit"></i></button><button class="btn btn-danger" onclick="deletePayment('${p._id}')"><i class="fas fa-trash"></i></button></div></div>`; }).join('') || `<div class="empty-state"><p>No payments recorded.</p></div>`;
}

// --- UTILITY & DELETE FUNCTIONS ---
function showLoading() { document.getElementById('loading').style.display = 'block'; }
function hideLoading() { document.getElementById('loading').style.display = 'none'; }
function showToast(message, type = 'info') { const toastContainer = document.getElementById('toast-container'); const toast = document.createElement('div'); toast.className = `toast ${type}`; toast.innerHTML = `<span>${message}</span>`; toastContainer.appendChild(toast); setTimeout(() => toast.remove(), 3000); }
function formatDate(dateString) { if (!dateString) return 'N/A'; return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }); }
function setupNavigation() { document.querySelector('[data-section="dashboard"]').classList.add('active'); }
window.onclick = (event) => { if (event.target == document.getElementById('modal')) closeModal(); }

async function editTrip(id) { showTripForm(id); }
async function deleteTrip(id) { await apiCall(`/trips/${id}`, 'DELETE'); showToast('Trip deleted!', 'success'); await loadAllData(); }
async function editDestination(id) { showDestinationForm(id); }
async function deleteDestination(id) { await apiCall(`/destinations/${id}`, 'DELETE'); showToast('Destination deleted!', 'success'); await loadAllData(); }
async function editUser(id) { showUserForm(id); }
async function deleteUser(id) { await apiCall(`/users/${id}`, 'DELETE'); showToast('User deleted!', 'success'); await loadAllData(); }
async function editBooking(id) { showBookingForm(id); }
async function deleteBooking(id) { await apiCall(`/bookings/${id}`, 'DELETE'); showToast('Booking deleted!', 'success'); await loadAllData(); }
async function editReview(id) { showReviewForm(id); }
async function deleteReview(id) { await apiCall(`/reviews/${id}`, 'DELETE'); showToast('Review deleted!', 'success'); await loadAllData(); }
async function editPayment(id) { showPaymentForm(id); }
async function deletePayment(id) { await apiCall(`/payments/${id}`, 'DELETE'); showToast('Payment deleted!', 'success'); await loadAllData(); }

