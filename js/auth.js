// Authentication functionality

// Login form submission
document.getElementById('loginForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    // In a real app, this would validate against a backend
    // For demo, we'll just check if user exists in localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => 
        (u.email === email || u.phone === email) && u.password === password
    );
    
    if (user) {
        // Store current user
        const currentUser = {
            name: user.name,
            email: user.email,
            phone: user.phone
        };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        alert('Login successful!');
        window.location.href = 'dashboard.html';
    } else {
        alert('Invalid credentials! For demo purposes, you can register or proceed without login.');
    }
});

// Register form submission
document.getElementById('registerForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const phone = document.getElementById('registerPhone').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    // Validate password match
    if (password !== confirmPassword) {
        alert('Passwords do not match!');
        return;
    }
    
    // Check if user already exists
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const existingUser = users.find(u => u.email === email || u.phone === phone);
    
    if (existingUser) {
        alert('User with this email or phone already exists!');
        return;
    }
    
    // Create new user
    const newUser = {
        id: 'USER' + Date.now(),
        name,
        email,
        phone,
        password, // In production, this should be hashed!
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Auto login
    const currentUser = {
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone
    };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    alert('Registration successful!');
    window.location.href = 'dashboard.html';
});

// Check if user is already logged in
function checkAuth() {
    const currentUser = localStorage.getItem('currentUser');
    const currentPath = window.location.pathname;
    
    if (currentUser && (currentPath.includes('login.html') || currentPath.includes('register.html'))) {
        window.location.href = 'dashboard.html';
    }
}

// Run auth check on page load
document.addEventListener('DOMContentLoaded', checkAuth);
