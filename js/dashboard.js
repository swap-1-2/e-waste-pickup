// Dashboard functionality

document.addEventListener('DOMContentLoaded', function() {
    loadUserData();
    loadPickups();
    loadRewardsHistory();
});

// Load user data
function loadUserData() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const tempUser = JSON.parse(localStorage.getItem('tempUser') || '{}');
    const user = currentUser.name ? currentUser : tempUser;

    if (user.name) {
        document.getElementById('userName').textContent = user.name;
        
        // Populate profile form
        document.getElementById('profileName').value = user.name || '';
        document.getElementById('profileEmail').value = user.email || '';
        document.getElementById('profilePhone').value = user.phone || '';
    }

    // Calculate stats
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    const userBookings = bookings.filter(b => 
        b.email === user.email || b.phone === user.phone
    );

    // Update stats
    document.getElementById('totalPickups').textContent = userBookings.length;
    
    const completedBookings = userBookings.filter(b => b.status === 'completed');
    let totalItems = 0;
    let totalRewards = 0;
    
    completedBookings.forEach(booking => {
        totalItems += booking.appliances.reduce((sum, a) => sum + a.quantity, 0);
        totalRewards += booking.reward || 0;
    });

    document.getElementById('totalItems').textContent = totalItems;
    document.getElementById('totalRewards').textContent = `₹${totalRewards}`;
    document.getElementById('carbonSaved').textContent = `${(totalItems * 5).toFixed(1)} kg`;
    
    // Update balance
    document.getElementById('cashBalance').textContent = `₹${totalRewards}`;
    document.getElementById('pointsBalance').textContent = totalRewards * 10;
}

// Load and display pickups
function loadPickups(filter = 'all') {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const tempUser = JSON.parse(localStorage.getItem('tempUser') || '{}');
    const user = currentUser.name ? currentUser : tempUser;

    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    let userBookings = bookings.filter(b => 
        b.email === user.email || b.phone === user.phone
    );

    // Apply filter
    if (filter !== 'all') {
        userBookings = userBookings.filter(b => b.status === filter);
    }

    const pickupsList = document.getElementById('pickupsList');
    
    if (userBookings.length === 0) {
        pickupsList.innerHTML = `
            <div class="empty-state">
                <p>No pickups found. Schedule your first pickup today!</p>
                <button onclick="window.location.href='booking.html'" class="cta-button">Schedule Pickup</button>
            </div>
        `;
        return;
    }

    // Sort by date (newest first)
    userBookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    pickupsList.innerHTML = userBookings.map(booking => {
        const totalItems = booking.appliances.reduce((sum, a) => sum + a.quantity, 0);
        const applianceTypes = booking.appliances.map(a => a.type).join(', ');
        
        return `
            <div class="pickup-card">
                <div class="pickup-header">
                    <div>
                        <div class="pickup-id">Booking ID: ${booking.id}</div>
                        <div style="color: var(--text-light); font-size: 0.9rem;">
                            ${new Date(booking.createdAt).toLocaleDateString()}
                        </div>
                    </div>
                    <span class="status-badge ${booking.status}">${capitalizeFirst(booking.status)}</span>
                </div>
                <div class="pickup-details">
                    <div class="detail-item">
                        <strong>Pickup Date</strong>
                        ${new Date(booking.pickupDate).toLocaleDateString()}
                    </div>
                    <div class="detail-item">
                        <strong>Time Slot</strong>
                        ${formatTimeSlot(booking.pickupTime)}
                    </div>
                    <div class="detail-item">
                        <strong>Items</strong>
                        ${totalItems} appliance(s)
                    </div>
                    <div class="detail-item">
                        <strong>Address</strong>
                        ${booking.city}, ${booking.state}
                    </div>
                </div>
                <div style="margin: 1rem 0; color: var(--text-light);">
                    <strong>Appliances:</strong> ${applianceTypes}
                </div>
                ${booking.status === 'completed' && booking.reward ? `
                    <div style="color: var(--success-color); font-weight: 600;">
                        Reward Earned: ₹${booking.reward}
                    </div>
                ` : ''}
                <div class="pickup-actions">
                    ${booking.status === 'pending' || booking.status === 'scheduled' ? `
                        <button onclick="cancelPickup('${booking.id}')" style="background-color: var(--error-color); color: white;">Cancel</button>
                    ` : ''}
                    <button onclick="viewPickupDetails('${booking.id}')" style="background-color: var(--primary-color); color: white;">View Details</button>
                </div>
            </div>
        `;
    }).join('');
}

// Filter pickups by status
function filterPickups() {
    const filter = document.getElementById('filterStatus').value;
    loadPickups(filter);
}

// Cancel pickup
function cancelPickup(bookingId) {
    if (confirm('Are you sure you want to cancel this pickup?')) {
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        const booking = bookings.find(b => b.id === bookingId);
        
        if (booking) {
            booking.status = 'cancelled';
            localStorage.setItem('bookings', JSON.stringify(bookings));
            loadPickups();
            loadUserData();
            alert('Pickup cancelled successfully!');
        }
    }
}

// View pickup details
function viewPickupDetails(bookingId) {
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    const booking = bookings.find(b => b.id === bookingId);
    
    if (booking) {
        const details = `
Booking ID: ${booking.id}
Status: ${capitalizeFirst(booking.status)}
Name: ${booking.fullName}
Phone: ${booking.phone}
Email: ${booking.email}

Pickup Date: ${new Date(booking.pickupDate).toLocaleDateString()}
Time Slot: ${formatTimeSlot(booking.pickupTime)}

Address:
${booking.address}
${booking.city}, ${booking.state} - ${booking.pincode}

Appliances:
${booking.appliances.map((a, i) => `${i + 1}. ${a.type} - ${a.brand || 'N/A'} (${a.quantity}x, ${a.condition})`).join('\n')}

${booking.notes ? `Notes: ${booking.notes}` : ''}
        `;
        alert(details);
    }
}

// Load rewards history
function loadRewardsHistory() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const tempUser = JSON.parse(localStorage.getItem('tempUser') || '{}');
    const user = currentUser.name ? currentUser : tempUser;

    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    const completedBookings = bookings.filter(b => 
        (b.email === user.email || b.phone === user.phone) && 
        b.status === 'completed' && 
        b.reward
    );

    const rewardsHistory = document.getElementById('rewardsHistory');
    
    if (completedBookings.length === 0) {
        rewardsHistory.innerHTML = `
            <div class="empty-state">
                <p>No rewards earned yet. Start recycling to earn rewards!</p>
            </div>
        `;
        return;
    }

    rewardsHistory.innerHTML = completedBookings.map(booking => `
        <div class="transaction-card">
            <div class="transaction-info">
                <h4>Pickup Reward - ${booking.id}</h4>
                <p>${new Date(booking.createdAt).toLocaleDateString()}</p>
            </div>
            <div class="transaction-amount credit">+₹${booking.reward}</div>
        </div>
    `).join('');
}

// Tab switching
function switchTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.remove('active');
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabName + 'Tab').classList.add('active');
    event.target.classList.add('active');
}

// Profile form submission
document.getElementById('profileForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const updatedUser = {
        ...currentUser,
        name: document.getElementById('profileName').value,
        email: document.getElementById('profileEmail').value,
        phone: document.getElementById('profilePhone').value,
        address: document.getElementById('profileAddress').value,
        city: document.getElementById('profileCity').value,
        pincode: document.getElementById('profilePincode').value
    };
    
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    alert('Profile updated successfully!');
    loadUserData();
});

// Show rewards modal
function showRewardsModal() {
    document.getElementById('rewardsModal').style.display = 'block';
}

// Close rewards modal
function closeRewardsModal() {
    document.getElementById('rewardsModal').style.display = 'none';
}

// Redeem cash
function redeemCash() {
    const balance = parseInt(document.getElementById('cashBalance').textContent.replace('₹', ''));
    if (balance < 500) {
        alert('Minimum balance of ₹500 required to redeem cash!');
        return;
    }
    alert('Cash redemption request submitted! Amount will be credited to your bank account within 3-5 business days.');
    closeRewardsModal();
}

// Redeem voucher
function redeemVoucher(platform) {
    const points = parseInt(document.getElementById('pointsBalance').textContent);
    if (points < 1000) {
        alert('Minimum 1000 points required to redeem voucher!');
        return;
    }
    alert(`${capitalizeFirst(platform)} voucher redemption request submitted! You will receive the voucher code via email.`);
    closeRewardsModal();
}

// Download certificate
function downloadCertificate() {
    const totalItems = parseInt(document.getElementById('totalItems').textContent);
    if (totalItems === 0) {
        alert('You need to recycle at least one item to download a certificate!');
        return;
    }
    alert('Certificate will be downloaded shortly! (Note: This is a demo - actual download not implemented)');
}

// Logout
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
}

// Helper functions
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatTimeSlot(slot) {
    const slots = {
        '9-12': '9:00 AM - 12:00 PM',
        '12-3': '12:00 PM - 3:00 PM',
        '3-6': '3:00 PM - 6:00 PM',
        '6-9': '6:00 PM - 9:00 PM'
    };
    return slots[slot] || slot;
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('rewardsModal');
    if (event.target === modal) {
        closeRewardsModal();
    }
}
