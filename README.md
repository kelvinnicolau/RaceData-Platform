# RaceData Platform

A full-stack web platform for Formula 1 data visualization and analysis using data from the F1 API (f1api.dev).

## 🏁 Overview

RaceData Platform is a comprehensive solution for analyzing Formula 1 racing data. The platform provides telemetry visualization, driver comparison tools, and detailed performance metrics for the 2025 F1 season.

**API Used**: [F1 API](https://f1api.dev) - A free and open-source API that provides data about Formula 1 races, drivers, teams, and circuits.

## 🧱 Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **@f1api/sdk** - Official SDK for F1 API (f1api.dev)
- **Axios** - HTTP client (used for additional requests)
- **CORS** - Cross-origin resource sharing

### Frontend
- **React** - UI library
- **Vite** - Build tool and dev server
- **Recharts** - Chart library for data visualization
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client for API calls

## 📁 Project Structure

```
racedata-platform/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── drivers.controller.js
│   │   │   ├── sessions.controller.js
│   │   │   ├── telemetry.controller.js
│   │   │   └── compare.controller.js
│   │   ├── services/
│   │   │   ├── f1api.service.js
│   │   │   └── openf1.service.js (deprecated)
│   │   ├── routes/
│   │   │   ├── drivers.routes.js
│   │   │   ├── sessions.routes.js
│   │   │   ├── telemetry.routes.js
│   │   │   └── compare.routes.js
│   │   ├── app.js
│   │   └── server.js
│   ├── package.json
│   └── .gitignore
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   └── Dashboard.jsx
│   │   ├── components/
│   │   │   ├── DriverCards.jsx
│   │   │   ├── TelemetryCharts.jsx
│   │   │   ├── ComparisonChart.jsx
│   │   │   └── LoadingSpinner.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── index.html
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd racedata-platform
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

1. **Start the backend server**
   ```bash
   cd backend
   npm start
   # or for development with auto-reload
   npm run dev
   ```
   The backend will run on `http://localhost:3001`

2. **Start the frontend development server**
   ```bash
   cd frontend
   npm run dev
   ```
   The frontend will run on `http://localhost:3000`

3. **Open your browser**
   Navigate to `http://localhost:3000` to see the RaceData Platform dashboard.

## 🔌 API Endpoints

### Backend API Routes

All endpoints are prefixed with `/api`

#### Get Drivers (2025 Season)
```
GET /api/drivers
```
Returns a list of all drivers from the 2025 F1 season.

**Response:**
```json
{
  "success": true,
  "year": 2025,
  "count": 20,
  "data": [
    {
      "driverNumber": 44,
      "name": "HAM",
      "fullName": "Lewis Hamilton",
      "team": "Mercedes",
      "country": "GB"
    }
  ]
}
```

#### Get Sessions (2025 Season)
```
GET /api/sessions
```
Returns all F1 races/sessions from the 2025 season.

**Response:**
```json
{
  "success": true,
  "year": 2025,
  "count": 24,
  "data": [
    {
      "sessionKey": "bahrain",
      "sessionName": "Bahrain Grand Prix",
      "dateStart": "2025-03-02T10:00:00Z",
      "dateEnd": null,
      "location": "Bahrain",
      "countryName": "Bahrain"
    }
  ]
}
```

#### Get Telemetry
```
GET /api/telemetry?driver=44&session=latest
```
Returns telemetry data for a specific driver.

**Parameters:**
- `driver` (required): Driver number (e.g., 44)
- `session` (optional): Session key or "latest"

**Response:**
```json
{
  "success": true,
  "driver": 44,
  "session": "latest",
  "count": 1000,
  "data": [
    {
      "date": "2025-03-02T10:05:00Z",
      "driverNumber": 44,
      "rpm": 12000,
      "speed": 320,
      "throttle": 0.95,
      "brake": 0.0,
      "drs": 1,
      "distance": 1500
    }
  ]
}
```

#### Compare Drivers
```
GET /api/compare?drivers=44,1&lap=best
```
Compares lap times between multiple drivers.

**Parameters:**
- `drivers` (required): Comma-separated driver numbers (e.g., "44,1")
- `lap` (optional): "best" or "all" (default: "best")

**Response:**
```json
{
  "success": true,
  "year": 2025,
  "lapType": "best",
  "drivers": [44, 1],
  "count": 2,
  "data": [
    {
      "driverNumber": 44,
      "laps": [...],
      "bestLap": {
        "lapNumber": 12,
        "duration": 87.234,
        "sector1": 28.123,
        "sector2": 29.456,
        "sector3": 29.655
      }
    }
  ]
}
```

## 📊 Features

### Dashboard Components

1. **Driver Selection**
   - Interactive buttons to select any driver from the 2025 season
   - Real-time data loading

2. **Driver Statistics Cards**
   - Driver name and number
   - Team information
   - Maximum speed
   - Average speed
   - Maximum RPM
   - Average throttle percentage

3. **Telemetry Charts**
   - **Speed vs Time**: Line chart showing speed variations over time
   - **RPM vs Time**: Engine RPM visualization
   - **Throttle vs Brake**: Dual-line chart comparing throttle and brake usage

4. **Driver Comparison**
   - Select 2-5 drivers to compare
   - Bar chart showing best lap times
   - Visual comparison of performance metrics

## 🔧 Backend Architecture

The backend is not just a proxy - it provides:

- **Data Normalization**: Standardizes data formats from OpenF1 API
- **Season Filtering**: Automatically filters for 2025 season
- **Error Handling**: Comprehensive error handling and validation
- **Response Formatting**: Consistent API response structure

### Service Layer

The `f1api.service.js` handles all interactions with the F1 API (f1api.dev):
- Normalizes driver data from F1 API responses
- Filters races/sessions by season (2025)
- Processes race results and qualifying data
- Compares lap times between drivers
- Transforms API responses to a consistent format

### F1 API Integration

This project uses the **[F1 API](https://f1api.dev)** - a free and open-source API for Formula 1 data.

**SDK Used**: `@f1api/sdk` - Official SDK for F1 API

**Key Features**:
- ✅ Completely free and open-source
- ✅ No authentication required
- ✅ Provides data about drivers, teams, races, circuits, and results
- ✅ Historical data available
- ✅ Easy to use with official SDK

**How it's used in this project**:

```javascript
import F1Api from "@f1api/sdk";

const f1Api = new F1Api();

// Get drivers
const drivers = await f1Api.getDrivers();

// Get races for a specific season
const races = await f1Api.getRaces({ season: 2025 });

// Get race results
const results = await f1Api.getResults({ driver: 44, season: 2025 });

// Get qualifying results
const qualifying = await f1Api.getQualifying({ driver: 44, season: 2025 });
```

**API Documentation**: [https://f1api.dev/docs](https://f1api.dev/docs)

**GitHub**: [https://github.com/f1api/f1api](https://github.com/f1api/f1api)

## 🎨 Frontend Architecture

- **Component-based**: Modular React components
- **Service Layer**: Centralized API calls via `api.js`
- **Responsive Design**: Mobile-friendly with Tailwind CSS
- **Real-time Updates**: Automatic data refresh on driver selection

## 🧠 Future Enhancements

- [ ] Redis caching for improved performance
- [ ] Rate limiting for API protection
- [ ] User authentication (JWT)
- [ ] Historical data analysis
- [ ] Export data to CSV/JSON
- [ ] Real-time race updates
- [ ] Advanced filtering options
- [ ] Dark/light theme toggle

## 📝 Environment Variables

### Backend
Create a `.env` file in the `backend/` directory:
```
PORT=3001
```

### Frontend
Create a `.env` file in the `frontend/` directory (optional):
```
VITE_API_URL=http://localhost:3001
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [F1 API](https://f1api.dev) - Free and open-source API for Formula 1 data
- [@f1api/sdk](https://www.npmjs.com/package/@f1api/sdk) - Official SDK for F1 API
- Formula 1 for the amazing sport and data

## 📞 Support

For issues, questions, or contributions, please open an issue on the repository.

---

**Built with ❤️ for F1 fans and data enthusiasts**

