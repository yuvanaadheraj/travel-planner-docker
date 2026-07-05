

function generateTripForm(tripId = null) {
    const trips = window.appData?.trips || [];
    const trip = trips.find(t => t._id === tripId) || {};
    const destinations = window.appData?.destinations || [];
    const users = window.appData?.users || [];
    const participantIds = trip.user_ids || [];

    return `
        <div class="form-group">
            <label for="title">Trip Title *</label>
            <input type="text" id="title" name="title" class="form-control" value="${trip.title || ''}" required>
        </div>
        <div class="form-group">
            <label for="destination_id">Destination *</label>
            <select id="destination_id" name="destination_id" class="form-control" required>
                <option value="">Select a destination</option>
                ${destinations.map(dest => `<option value="${dest._id}" ${trip.destination_id === dest._id ? 'selected' : ''}>${dest.name}, ${dest.city}</option>`).join('')}
            </select>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label for="start_date">Start Date *</label>
                <input type="date" id="start_date" name="start_date" class="form-control" value="${trip.start_date || ''}" required>
            </div>
            <div class="form-group">
                <label for="end_date">End Date *</label>
                <input type="date" id="end_date" name="end_date" class="form-control" value="${trip.end_date || ''}" required>
            </div>
        </div>
        <div class="form-group">
            <label for="budget">Budget (₹)</label>
            <input type="number" id="budget" name="budget" class="form-control" placeholder="Enter budget in ₹" value="${trip.budget || ''}">
        </div>
        <div class="form-group">
            <label for="status">Status</label>
            <select id="status" name="status" class="form-control">
                <option value="planned" ${trip.status === 'planned' ? 'selected' : ''}>Planned</option>
                <option value="ongoing" ${trip.status === 'ongoing' ? 'selected' : ''}>Ongoing</option>
                <option value="completed" ${trip.status === 'completed' ? 'selected' : ''}>Completed</option>
            </select>
        </div>
        <div class="form-group">
            <label>Participants *</label>
            <div class="user-checkbox-group">
                ${users.map(user => `
                    <div class="checkbox-container">
                        <input type="checkbox" id="user_${user._id}" name="user_ids" value="${user._id}" ${participantIds.includes(user._id) ? 'checked' : ''}>
                        <label for="user_${user._id}">${user.name}</label>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function generateDestinationForm(destinationId = null) {
    const dest = (window.appData && window.appData.destinations.find(d => d._id === destinationId)) || {};
    return `
        <div class="form-group">
            <label for="name">Destination Name *</label>
            <input type="text" id="name" name="name" class="form-control" value="${dest.name || ''}" required>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label for="city">City *</label>
                <input type="text" id="city" name="city" class="form-control" value="${dest.city || ''}" required>
            </div>
            <div class="form-group">
                <label for="country">Country *</label>
                <input type="text" id="country" name="country" class="form-control" value="${dest.country || ''}" required>
            </div>
        </div>
        <div class="form-group">
            <label for="description">Description</label>
            <textarea id="description" name="description" class="form-control" rows="3" placeholder="Describe this destination">${dest.description || ''}</textarea>
        </div>
        <div class="form-group">
            <label for="best_time_to_visit">Best Time to Visit</label>
            <input type="text" id="best_time_to_visit" name="best_time_to_visit" class="form-control" placeholder="e.g., Spring, Summer, etc." value="${dest.best_time_to_visit || ''}">
        </div>
        <p class="form-hint">An image will be automatically fetched from Unsplash when you save.</p>
    `;
}

function generateUserForm(userId = null) {
    const user = window.appData.users.find(u => u._id === userId) || {};
    return `
        <div class="form-group">
            <label for="name">Full Name *</label>
            <input type="text" id="name" name="name" class="form-control" value="${user.name || ''}" required>
        </div>
        <div class="form-group">
            <label for="email">Email *</label>
            <input type="email" id="email" name="email" class="form-control" value="${user.email || ''}" required>
        </div>
        <div class="form-group">
            <label for="phone">Phone Number</label>
            <input type="tel" id="phone" name="phone" class="form-control" placeholder="Enter phone number" value="${user.phone || ''}">
        </div>
    `;
}

function generateBookingForm(bookingId = null) {
    const booking = window.appData.bookings.find(b => b._id === bookingId) || {};
    const trips = window.appData?.trips || [];
    return `
        <div class="form-group">
            <label for="trip_id">Trip *</label>
            <select id="trip_id" name="trip_id" class="form-control" required>
                <option value="">Select a trip</option>
                ${trips.map(trip => `<option value="${trip._id}" ${booking.trip_id === trip._id ? 'selected' : ''}>${trip.title}</option>`).join('')}
            </select>
        </div>
        <div class="form-group">
            <label for="booking_type">Booking Type *</label>
            <select id="booking_type" name="booking_type" class="form-control" required>
                <option value="">Select booking type</option>
                <option value="hotel" ${booking.booking_type === 'hotel' ? 'selected' : ''}>Hotel</option>
                <option value="transport" ${booking.booking_type === 'transport' ? 'selected' : ''}>Transport</option>
                <option value="activity" ${booking.booking_type === 'activity' ? 'selected' : ''}>Activity</option>
            </select>
        </div>
        <div class="form-group">
            <label for="amount">Amount (₹) *</label>
            <input type="number" id="amount" name="amount" class="form-control" step="0.01" value="${booking.amount || ''}" required>
        </div>
        <div class="form-group">
            <label for="status">Status</label>
            <select id="status" name="status" class="form-control">
                <option value="pending" ${booking.status === 'pending' ? 'selected' : ''}>Pending</option>
                <option value="confirmed" ${booking.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
                <option value="canceled" ${booking.status === 'canceled' ? 'selected' : ''}>Canceled</option>
            </select>
        </div>
    `;
}

function generateActivityForm(activityId = null) {
    const trips = window.appData?.trips || [];
    return `
        <div class="form-group">
            <label for="activity_name">Activity Name *</label>
            <input type="text" id="activity_name" name="activity_name" class="form-control" required>
        </div>
        <div class="form-group">
            <label for="trip_id">Trip *</label>
            <select id="trip_id" name="trip_id" class="form-control" required>
                <option value="">Select a trip</option>
                ${trips.map(trip => `<option value="${trip._id}">${trip.title}</option>`).join('')}
            </select>
        </div>
        <div class="form-group">
            <label for="activity_date">Activity Date *</label>
            <input type="date" id="activity_date" name="activity_date" class="form-control" required>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label for="location">Location</label>
                <input type="text" id="location" name="location" class="form-control" placeholder="e.g., Eiffel Tower">
            </div>
            <div class="form-group">
                <label for="latitude">Latitude (for Map)</label>
                <input type="number" id="latitude" name="latitude" class="form-control" step="any" placeholder="Optional: 48.8584">
            </div>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label for="longitude">Longitude (for Map)</label>
                <input type="number" id="longitude" name="longitude" class="form-control" step="any" placeholder="Optional: 2.2945">
            </div>
            <div class="form-group">
                </div>
        </div>
    `;
}

function generateReviewForm(reviewId = null) {
    const trips = window.appData?.trips || [];
    const users = window.appData?.users || [];
    return `
        <div class="form-group">
            <label for="trip_id">Trip *</label>
            <select id="trip_id" name="trip_id" class="form-control" required>
                <option value="">Select a trip</option>
                ${trips.map(trip => `<option value="${trip._id}">${trip.title}</option>`).join('')}
            </select>
        </div>
        <div class="form-group">
            <label for="user_id">User *</label>
            <select id="user_id" name="user_id" class="form-control" required>
                <option value="">Select a user</option>
                ${users.map(user => `<option value="${user._id}">${user.name}</option>`).join('')}
            </select>
        </div>
        <div class="form-group">
            <label for="rating">Rating *</label>
            <select id="rating" name="rating" class="form-control" required>
                <option value="">Select rating</option>
                <option value="1">1 Star</option>
                <option value="2">2 Stars</option>
                <option value="3">3 Stars</option>
                <option value="4">4 Stars</option>
                <option value="5">5 Stars</option>
            </select>
        </div>
        <div class="form-group">
            <label for="comment">Comment</label>
            <textarea id="comment" name="comment" class="form-control" rows="3" placeholder="Write your review..."></textarea>
        </div>
    `;
}

function generatePaymentForm(paymentId = null) {
    const bookings = window.appData?.bookings || [];
    return `
        <div class="form-group">
            <label for="booking_id">Booking *</label>
            <select id="booking_id" name="booking_id" class="form-control" required>
                <option value="">Select a booking</option>
                ${bookings.map(booking => `<option value="${booking._id}">${booking.booking_type} - ₹${booking.amount}</option>`).join('')}
            </select>
        </div>
        <div class="form-group">
            <label for="amount">Amount (₹) *</label>
            <input type="number" id="amount" name="amount" class="form-control" step="0.01" required>
        </div>
        <div class="form-group">
            <label for="payment_method">Payment Method *</label>
            <select id="payment_method" name="payment_method" class="form-control" required>
                <option value="">Select payment method</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Debit Card">Debit Card</option>
                <option value="UPI">UPI</option>
                <option value="Net Banking">Net Banking</option>
                <option value="Cash">Cash</option>
                <option value="Other">Other</option>
            </select>
        </div>
        <div class="form-group">
            <label for="status">Status</label>
            <select id="status" name="status" class="form-control">
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
            </select>
        </div>
    `;
}

// AI Trip Generator Form
function generateAITripForm() {
    return `
        <div class="form-group">
            <label for="ai-destination">Destination *</label>
            <input type="text" id="ai-destination" name="destination" class="form-control" placeholder="e.g., Goa, India" required>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label for="ai-duration">Duration (Days) *</label>
                <input type="number" id="ai-duration" name="duration" class="form-control" min="1" max="30" required>
            </div>
            <div class="form-group">
                <label for="ai-budget">Budget Style</label>
                <select id="ai-budget" name="budget" class="form-control">
                    <option value="moderate">Moderate</option>
                    <option value="low">Low</option>
                    <option value="high">High</option>
                    <option value="luxury">Luxury</option>
                </select>
            </div>
        </div>
        <div class="form-group">
            <label for="ai-interests">Interests (Comma Separated)</label>
            <input type="text" id="ai-interests" name="interests" class="form-control" placeholder="e.g., Beaches, Food, Temples">
        </div>
        <div id="ai-itinerary-output" class="activity-list" style="margin-top: 25px; border-top: 1px solid #eee; padding-top: 15px;">
            <h4>Generated Itinerary Preview:</h4>
            <p style="color: #666;">Click 'Generate Itinerary' to create your plan.</p>
        </div>
    `;
}

// AI Budget Predictor Form
function generateBudgetPredictorForm() {
    return `
        <div class="form-group">
            <label for="bp-destination">Destination *</label>
            <input type="text" id="bp-destination" name="destination" class="form-control" placeholder="e.g., Manali, India" required>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label for="bp-duration">Duration (Days) *</label>
                <input type="number" id="bp-duration" name="duration" class="form-control" min="1" required>
            </div>
            <div class="form-group">
                <label for="bp-travelers">Number of Travelers *</label>
                <input type="number" id="bp-travelers" name="travelers" class="form-control" min="1" value="1" required>
            </div>
        </div>
        <div class="form-group">
            <label for="bp-travel-style">Travel Style *</label>
            <select id="bp-travel-style" name="travel_style" class="form-control" required>
                <option value="Budget">Budget</option>
                <option value="Mid-range" selected>Mid-range</option>
                <option value="Luxury">Luxury</option>
            </select>
        </div>
        <div id="budget-prediction-output" class="budget-prediction-output" style="margin-top: 25px; border-top: 1px solid #eee; padding-top: 15px;">
            <h4>Predicted Budget:</h4>
            <p style="color: #666;">Fill out the form and click 'Predict Budget' to see an estimate.</p>
        </div>
    `;
}


