// Booking page functionality

let applianceCount = 1;

// Set minimum date for pickup
document.addEventListener('DOMContentLoaded', function() {
    const pickupDateInput = document.getElementById('pickupDate');
    if (pickupDateInput) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        pickupDateInput.min = tomorrow.toISOString().split('T')[0];
    }
    
    // Add event listeners for reward estimation
    const form = document.getElementById('bookingForm');
    if (form) {
        form.addEventListener('change', updateRewardEstimate);
    }
});

// Add new appliance field
function addAppliance() {
    const applianceList = document.getElementById('applianceList');
    const newAppliance = document.createElement('div');
    newAppliance.className = 'appliance-item';
    newAppliance.innerHTML = `
        <div class="form-row">
            <div class="form-group">
                <label for="applianceType${applianceCount}">Appliance Type *</label>
                <select id="applianceType${applianceCount}" name="applianceType${applianceCount}" required>
                    <option value="">Select Type</option>
                    <option value="mobile">Mobile Phone</option>
                    <option value="laptop">Laptop</option>
                    <option value="desktop">Desktop PC</option>
                    <option value="tv">Television</option>
                    <option value="monitor">Monitor</option>
                    <option value="printer">Printer</option>
                    <option value="refrigerator">Refrigerator</option>
                    <option value="washing-machine">Washing Machine</option>
                    <option value="microwave">Microwave</option>
                    <option value="ac">Air Conditioner</option>
                    <option value="iron">Iron</option>
                    <option value="toaster">Toaster</option>
                    <option value="gaming-console">Gaming Console</option>
                    <option value="other">Other</option>
                </select>
            </div>
            <div class="form-group">
                <label for="brand${applianceCount}">Brand</label>
                <input type="text" id="brand${applianceCount}" name="brand${applianceCount}">
            </div>
            <div class="form-group">
                <label for="quantity${applianceCount}">Quantity *</label>
                <input type="number" id="quantity${applianceCount}" name="quantity${applianceCount}" min="1" value="1" required>
            </div>
        </div>
        <div class="form-group">
            <label for="condition${applianceCount}">Condition</label>
            <select id="condition${applianceCount}" name="condition${applianceCount}">
                <option value="working">Working</option>
                <option value="partially-working">Partially Working</option>
                <option value="not-working">Not Working</option>
            </select>
        </div>
        <button type="button" class="reset-btn" onclick="removeAppliance(this)" style="width: auto; padding: 0.5rem 1rem;">Remove</button>
    `;
    applianceList.appendChild(newAppliance);
    applianceCount++;
    updateRewardEstimate();
}

// Remove appliance field
function removeAppliance(button) {
    button.parentElement.remove();
    updateRewardEstimate();
}

// Update reward estimate based on appliances
function updateRewardEstimate() {
    const rewardRanges = {
        'mobile': { min: 100, max: 500 },
        'laptop': { min: 500, max: 2000 },
        'desktop': { min: 300, max: 1500 },
        'tv': { min: 300, max: 1000 },
        'monitor': { min: 200, max: 500 },
        'printer': { min: 100, max: 300 },
        'refrigerator': { min: 1000, max: 5000 },
        'washing-machine': { min: 800, max: 3500 },
        'microwave': { min: 100, max: 300 },
        'ac': { min: 1000, max: 3500 },
        'iron': { min: 50, max: 150 },
        'toaster': { min: 30, max: 100 },
        'gaming-console': { min: 200, max: 800 },
        'other': { min: 50, max: 200 }
    };

    let totalMin = 0;
    let totalMax = 0;

    // Calculate total from all appliances
    for (let i = 0; i < applianceCount; i++) {
        const typeElement = document.getElementById(`applianceType${i}`);
        const quantityElement = document.getElementById(`quantity${i}`);
        
        if (typeElement && quantityElement && typeElement.value) {
            const quantity = parseInt(quantityElement.value) || 1;
            const range = rewardRanges[typeElement.value] || { min: 0, max: 0 };
            totalMin += range.min * quantity;
            totalMax += range.max * quantity;
        }
    }

    const estimateElement = document.getElementById('estimatedReward');
    if (estimateElement) {
        if (totalMin === 0 && totalMax === 0) {
            estimateElement.textContent = '₹0 - ₹500';
        } else {
            estimateElement.textContent = `₹${totalMin} - ₹${totalMax}`;
        }
    }
}

// Handle form submission
document.getElementById('bookingForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Collect form data
    const formData = {
        id: 'BK' + Date.now(),
        fullName: document.getElementById('fullName').value,
        phone: document.getElementById('phone').value,
        email: document.getElementById('email').value,
        address: document.getElementById('address').value,
        city: document.getElementById('city').value,
        state: document.getElementById('state').value,
        pincode: document.getElementById('pincode').value,
        pickupDate: document.getElementById('pickupDate').value,
        pickupTime: document.getElementById('pickupTime').value,
        notes: document.getElementById('notes').value,
        status: 'pending',
        createdAt: new Date().toISOString(),
        appliances: []
    };

    // Collect appliance data
    for (let i = 0; i < applianceCount; i++) {
        const typeElement = document.getElementById(`applianceType${i}`);
        if (typeElement && typeElement.value) {
            formData.appliances.push({
                type: typeElement.value,
                brand: document.getElementById(`brand${i}`)?.value || '',
                quantity: parseInt(document.getElementById(`quantity${i}`)?.value) || 1,
                condition: document.getElementById(`condition${i}`)?.value || 'not-working'
            });
        }
    }

    // Save to localStorage
    let bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    bookings.push(formData);
    localStorage.setItem('bookings', JSON.stringify(bookings));

    // Also save user info if not logged in
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) {
        const tempUser = {
            name: formData.fullName,
            email: formData.email,
            phone: formData.phone
        };
        localStorage.setItem('tempUser', JSON.stringify(tempUser));
    }

    // Show success message
    document.getElementById('bookingForm').style.display = 'none';
    const summary = document.getElementById('bookingSummary');
    summary.style.display = 'block';
    document.getElementById('bookingId').textContent = formData.id;

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Reset booking form
function resetBooking() {
    document.getElementById('bookingForm').style.display = 'block';
    document.getElementById('bookingSummary').style.display = 'none';
    document.getElementById('bookingForm').reset();
    
    // Reset to single appliance
    const applianceList = document.getElementById('applianceList');
    applianceList.innerHTML = `
        <div class="appliance-item">
            <div class="form-row">
                <div class="form-group">
                    <label for="applianceType0">Appliance Type *</label>
                    <select id="applianceType0" name="applianceType0" required>
                        <option value="">Select Type</option>
                        <option value="mobile">Mobile Phone</option>
                        <option value="laptop">Laptop</option>
                        <option value="desktop">Desktop PC</option>
                        <option value="tv">Television</option>
                        <option value="monitor">Monitor</option>
                        <option value="printer">Printer</option>
                        <option value="refrigerator">Refrigerator</option>
                        <option value="washing-machine">Washing Machine</option>
                        <option value="microwave">Microwave</option>
                        <option value="ac">Air Conditioner</option>
                        <option value="iron">Iron</option>
                        <option value="toaster">Toaster</option>
                        <option value="gaming-console">Gaming Console</option>
                        <option value="other">Other</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="brand0">Brand</label>
                    <input type="text" id="brand0" name="brand0">
                </div>
                <div class="form-group">
                    <label for="quantity0">Quantity *</label>
                    <input type="number" id="quantity0" name="quantity0" min="1" value="1" required>
                </div>
            </div>
            <div class="form-group">
                <label for="condition0">Condition</label>
                <select id="condition0" name="condition0">
                    <option value="working">Working</option>
                    <option value="partially-working">Partially Working</option>
                    <option value="not-working">Not Working</option>
                </select>
            </div>
        </div>
    `;
    applianceCount = 1;
    updateRewardEstimate();
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}
