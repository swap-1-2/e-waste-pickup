# EcoScrap - E-Waste Pickup & Rewards Platform

![EcoScrap](https://img.shields.io/badge/version-1.0.0-green)
![License](https://img.shields.io/badge/license-MIT-blue)

## 🌟 Overview

EcoScrap is a comprehensive web application that enables users to schedule pickups for their old electric appliances and electronics, disposing them as scrap in exchange for rewards. Our platform promotes environmental sustainability while rewarding users for responsible e-waste disposal.

## ✨ Features

### For Users
- **Easy Pickup Scheduling**: Book pickups with a simple form
- **Multiple Appliances**: Schedule pickup for various electronics (phones, laptops, TVs, refrigerators, etc.)
- **Rewards System**: Earn cashback, reward points, and carbon credits
- **User Dashboard**: Track pickups, rewards, and environmental impact
- **Status Tracking**: Monitor pickup status from pending to completed
- **Profile Management**: Save addresses and preferences for quick bookings

### For Admin (Backend)
- **Booking Management**: View and manage all pickup requests
- **Status Updates**: Update booking status and assign rewards
- **User Management**: View user information and statistics
- **Analytics Dashboard**: Track overall platform statistics

## 🛠️ Technology Stack

### Frontend
- HTML5
- CSS3 (Modern, responsive design)
- Vanilla JavaScript (ES6+)
- LocalStorage for client-side data (demo mode)

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- RESTful API architecture

## 📁 Project Structure

```
ecoscrap/
├── index.html              # Homepage
├── booking.html            # Pickup booking page
├── dashboard.html          # User dashboard
├── login.html             # Login page
├── register.html          # Registration page
├── css/
│   └── style.css          # Main stylesheet
├── js/
│   ├── main.js            # General functionality
│   ├── booking.js         # Booking form logic
│   ├── dashboard.js       # Dashboard functionality
│   └── auth.js            # Authentication logic
├── server/
│   └── server.js          # Backend API server
├── package.json           # Project dependencies
└── README.md             # This file
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- Web browser (Chrome, Firefox, Safari, etc.)

### Installation

1. **Clone or navigate to the project directory**
   ```bash
   cd myapp2
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up MongoDB**
   - Option 1: Use local MongoDB
     ```bash
     # Make sure MongoDB is running on localhost:27017
     ```
   - Option 2: Use MongoDB Atlas (cloud)
     - Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
     - Get your connection string
     - Create a `.env` file in the project root:
       ```
       MONGODB_URI=your_mongodb_connection_string
       PORT=3000
       ```

4. **Start the server**
   ```bash
   npm start
   ```
   
   For development with auto-restart:
   ```bash
   npm run dev
   ```

5. **Open the application**
   - Open `index.html` in your browser, or
   - If serving through the backend, visit `http://localhost:3000`

## 💡 Usage

### Demo Mode (Without Backend)
The application can run entirely in the browser using localStorage:
1. Open `index.html` directly in a browser
2. Register a new account or skip to booking
3. Schedule a pickup
4. View your dashboard to track bookings

### Full Mode (With Backend)
When the backend is running, the application will use the API:
1. Start the server: `npm start`
2. Register an account
3. Login with your credentials
4. Book pickups and earn rewards
5. Track everything in your dashboard

## 📋 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Bookings
- `POST /api/bookings` - Create new booking
- `GET /api/bookings` - Get all bookings (with filters)
- `GET /api/bookings/:id` - Get single booking
- `PATCH /api/bookings/:id/status` - Update booking status
- `DELETE /api/bookings/:id` - Cancel booking

### Users
- `GET /api/users/:id` - Get user profile
- `PATCH /api/users/:id` - Update user profile

### Rewards
- `GET /api/rewards/:userId` - Get user rewards

### Statistics
- `GET /api/stats/dashboard` - Get platform statistics

## 🎁 Reward Structure

| Appliance Type | Reward Range |
|---------------|--------------|
| Mobile Phones | ₹100 - ₹500 |
| Laptops | ₹500 - ₹2000 |
| Desktop PCs | ₹300 - ₹1500 |
| TVs | ₹300 - ₹1000 |
| Refrigerators | ₹1000 - ₹3000 |
| Washing Machines | ₹800 - ₹2500 |
| Air Conditioners | ₹1000 - ₹3500 |
| Small Appliances | ₹30 - ₹300 |

*Actual rewards depend on condition and age of the appliance*

## 🔒 Security Notes

⚠️ **Important**: This is a demonstration application. For production use:
- Implement proper password hashing (bcrypt)
- Add JWT or session-based authentication
- Implement HTTPS
- Add input validation and sanitization
- Implement rate limiting
- Add CSRF protection
- Use environment variables for sensitive data

## 🌱 Environmental Impact

For every item recycled:
- Approximately 5 kg of CO2 emissions prevented
- Toxic materials kept out of landfills
- Valuable materials recovered for reuse

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 📞 Support

For support, email support@ecoscrap.com or call 1800-123-4567 (Demo)

## 🗺️ Future Enhancements

- [ ] Real-time pickup tracking with GPS
- [ ] Mobile app (iOS & Android)
- [ ] Payment gateway integration
- [ ] Automated reward calculation with AI
- [ ] Partnership with recycling centers
- [ ] Gamification features
- [ ] Social sharing of environmental impact
- [ ] Multi-language support
- [ ] Admin dashboard UI

## 👨‍💻 Development

To modify the application:
1. HTML files for structure
2. `css/style.css` for styling
3. `js/*.js` files for frontend logic
4. `server/server.js` for backend API

Happy Recycling! ♻️
