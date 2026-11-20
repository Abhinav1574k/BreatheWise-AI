# BreatheWise AI — Urban Air Quality Intelligence Platform

> **Tagline:** *Breathe Better. Live Smarter.*  
> **Submission:** PromptWars Virtual Challenge 06: Urban Air Quality Assistant  
> **Platform Category:** AI-Powered Environmental Intelligence & Decision Platform

---

## 1. Product Vision & Philosophy

**BreatheWise AI** is a production-quality environmental intelligence platform engineered to transform fragmented, complex atmospheric data into personalized, explainable, and proactive daily decisions for individuals, families, athletes, commuters, and communities.

Rather than presenting static, generic numbers or basic chatbots, BreatheWise AI implements a systematic 4-stage operational loop:

$$\text{UNDERSTAND} \longrightarrow \text{PERSONALIZE} \longrightarrow \text{RECOMMEND} \longrightarrow \text{MEASURE}$$

1. **Understand:** Synthesizes 6 critical pollutant concentrations ($PM_{2.5}, PM_{10}, NO_2, SO_2, CO, O_3$) using authentic Indian Central Pollution Control Board (CPCB) NAQI piecewise formulas alongside global EPA standards, while strictly disclosing model-based estimates vs. ground monitoring stations.
2. **Personalize:** Tailors risk analysis to vulnerability tiers (asthma/respiratory sensitivity, young children, senior citizens, high-ventilation endurance athletes, and outdoor workers).
3. **Recommend:** Delivers scientifically grounded, non-alarmist exposure guidance—including optimal diurnal exercise windows, commute precautions, and indoor air purification strategies.
4. **Measure:** Tracks quantifiable personal sustainability choices (public transit, cycling, carpooling, remote work) using documented ARAI/EPA emission factors ($g\text{ CO}_2e/\text{km}$ avoided) while maintaining scientific distinction between individual carbon offsets and macro-scale ambient urban AQI changes.

---

## 2. Core Features & Platform Modules

### 1. Air Intelligence Dashboard (`/dashboard`)
- **Prominent CPCB AQI Gauge:** Visual radial meter calibrated to the official 6-category CPCB framework: Good (0–50), Satisfactory (51–100), Moderate (101–200), Poor (201–300), Very Poor (301–400), Severe (401–500).
- **6-Pollutant Breakdown:** Live sub-indices for $PM_{2.5}, PM_{10}, NO_2, SO_2, CO, O_3$ with health advisory benchmarks and clear identification of the dominant pollutant.
- **24-Hour Diurnal Forecast & Exposure Curves:** Interactive Recharts area and bar charts tracking hourly atmospheric dispersion and thermal inversion peaks.
- **AI Daily Briefing Banner:** Context-aware summary, best outdoor activity window, peak exposure window, and indoor tips derived from live forecast points.

### 2. AI Air Companion (`/assistant`)
- **Google GenAI SDK Integration:** Powered by Google Gemini 2.5 using the official `@google/genai` library.
- **Context Injection:** Injects real-time pollutant levels, dominant pollutants, user health sensitivities, and 24-hour trends into prompts.
- **Structured Recommendation Matrix:** Generates typed JSON response schemas containing priority directives, activity safety grids, and source attribution.
- **Deterministic Rule Engine Fallback:** If the Gemini API key is missing, network is offline, or rate limits are reached, the system activates a verified, rule-based clinical and atmospheric decision matrix with zero simulated hallucination.
- **Medical & Ethical Guardrails:** Explicit disclaimers that environmental recommendations are protective exposure guidance, never medical diagnoses or drug prescriptions.

### 3. Smart Day Planner (`/planner`)
- **Diurnal Atmospheric Exposure Optimizer:** Generates a personalized daily schedule based on wake-up time, commute hours, and workout habits.
- **Physics-Grounded Timelines:** Maps morning thermal inversions (dawn particle trapping), mid-day solar convective boundary layer expansion, and evening traffic convergence.
- **Customizable Timeline:** Add, edit, or remove activity slots with actionable checklists.

### 4. Indoor Air Coach (`/indoor`)
- **Room-Specific IAQ Strategies:** Dedicated protocols for Bedrooms (nighttime sleep air & CO₂), Living Rooms (dust resuspension & VOCs), Kitchens (aerosolized oil PM2.5 & stove NO₂), and Home Offices (cognitive focus & CO₂ threshold).
- **Interactive CADR Purifier Calculator:** Calculates recommended Clean Air Delivery Rate (in CFM and $m^3/h$) according to AHAM standards (4.8 air changes per hour).
- **Transparency Disclosure:** Explicitly notes that recommendations represent building physics and ambient infiltration models, not physical indoor IoT sensors.

### 5. Community Pollution Map (`/explore`)
- **Leaflet & OpenStreetMap Dark Cartography:** Interactive geospatial map with custom color-coded CPCB pins.
- **Regional Atmospheric Grid Nodes:** Visualizes model grid estimates (0.05° resolution) across Indian metropolitan nodes and global cities.
- **Location Detail Drawer:** Inspect localized PM2.5 and PM10 sub-indices and set any map point as the active dashboard location with a single click.

### 6. Community Insights & Citizen Reporting (`/community`)
- **Citizen Incident Reporting:** File local environmental reports (construction dust, garbage burning, crop residue, industrial smoke, vehicle idling).
- **Moderation-Ready Status:** Explicitly tagged as *citizen-reported* with community upvoting/corroboration before municipal escalation.
- **Community Challenges:** Collective decarbonization goals (e.g., 7-Day Car-Free Challenge, Green Balcony Initiative).

### 7. Eco Impact Tracker (`/impact`)
- **Personal Decarbonization Ledger:** Record sustainable mobility actions (Metro, bus, cycling, walking, carpooling, remote work, trees planted).
- **Documented Emission Factors:** Derived from Automotive Research Association of India (ARAI) and US EPA benchmarks (170g $\text{CO}_2e/\text{km}$ baseline passenger car).
- **7-Day Trend Charts & Milestone Badges:** Track cumulative avoided carbon emissions, equivalent trees planted, and milestone badges.

### 8. Preferences & Profile Settings (`/settings`)
- **Zero-Friction Guest Mode:** Works immediately without mandatory account registration; persists preferences in localStorage and MongoDB.
- **Personal Vulnerability Profiles:** Configure asthma/allergies, athletes, young children, or seniors.
- **Theme Switcher:** Seamless transition between deep dark mode (`#080D14`) and functional light mode.

---

## 3. Indian CPCB NAQI Methodology & Breakpoints

The Indian National Air Quality Index (NAQI) established by the Central Pollution Control Board (CPCB) calculates sub-indices using a piecewise linear interpolation:

$$I_p = \left[\frac{I_{HI} - I_{LO}}{B_{HI} - B_{LO}} \cdot (C_p - B_{LO})\right] + I_{LO}$$

The overall AQI is the maximum sub-index across all evaluated pollutants:

$$\text{AQI} = \max(I_{PM_{2.5}}, I_{PM_{10}}, I_{NO_2}, I_{SO_2}, I_{CO}, I_{O_3})$$

### Official CPCB Breakpoints:
| Category | AQI Range | $PM_{2.5}$ ($\mu g/m^3$) | $PM_{10}$ ($\mu g/m^3$) | $NO_2$ ($\mu g/m^3$) | $SO_2$ ($\mu g/m^3$) | $CO$ ($mg/m^3$) | $O_3$ ($\mu g/m^3$) | Palette Code |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Good** | 0 – 50 | 0 – 30 | 0 – 50 | 0 – 40 | 0 – 40 | 0.0 – 1.0 | 0 – 50 | `#10B981` (Emerald) |
| **Satisfactory** | 51 – 100 | 31 – 60 | 51 – 100 | 41 – 80 | 41 – 80 | 1.1 – 2.0 | 51 – 100 | `#84CC16` (Lime) |
| **Moderate** | 101 – 200 | 61 – 90 | 101 – 250 | 81 – 180 | 81 – 380 | 2.1 – 10.0 | 101 – 168 | `#EAB308` (Yellow) |
| **Poor** | 201 – 300 | 91 – 120 | 251 – 350 | 181 – 280 | 381 – 800 | 10.1 – 17.0 | 169 – 208 | `#F97316` (Orange) |
| **Very Poor** | 301 – 400 | 121 – 250 | 351 – 430 | 281 – 400 | 801 – 1600 | 17.1 – 34.0 | 209 – 748 | `#EF4444` (Red) |
| **Severe** | 401 – 500 | > 250 | > 430 | > 400 | > 1600 | > 34.0 | > 748 | `#7F1D1D` (Dark Maroon) |

---

## 4. Technology Stack

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, Lucide React, Recharts, Leaflet, React Leaflet.
- **Backend:** Node.js (v22 LTS), Express.js, TypeScript, Mongoose, Helmet, CORS, Express-Rate-Limit, Zod.
- **AI Engine:** Google Gemini API using the official `@google/genai` SDK (`gemini-2.5-flash`), with structured JSON output and a deterministic fallback rules engine.
- **Telemetry & Cartography:** Open-Meteo Air Quality API (CAMS/ECMWF atmospheric chemistry models), OpenStreetMap, Nominatim geocoding.
- **Database:** MongoDB Atlas / Local MongoDB with 15-minute TTL caching on atmospheric payloads.

---

## 5. Local Setup & Installation

### Prerequisites
- Node.js version 18+ (tested on Node.js v22.23.1)
- npm version 9+
- MongoDB installed locally OR a free MongoDB Atlas connection URI

### 1. Clone & Install Dependencies
```bash
git clone <repository_url>
cd Breathewise-AI

# Install root dependencies
npm install

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
cd ..
```

### 2. Configure Environment Variables
Copy `.env.example` in both server and client folders:
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit `server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/breathewise
GEMINI_API_KEY=your_gemini_api_key_here
```
*(Note: If you do not have a Gemini API key immediately, leave `GEMINI_API_KEY` blank. BreatheWise AI will run with its deterministic intelligence engine).*

### 3. Run the Automated Test Suite
Verify all 31 unit, CPCB calculation, and integration tests:
```bash
npm run test --prefix server
```

### 4. Start Development Servers
Run both backend (port 5000) and frontend (port 5173) concurrently:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 6. REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check, DB status, and AI configuration status |
| `GET` | `/api/air-quality/current?lat=&lon=&name=` | Current CPCB AQI, sub-indices, 24h forecast, daily insight |
| `GET` | `/api/air-quality/forecast?lat=&lon=` | 24-hour diurnal pollutant projections |
| `GET` | `/api/locations/search?q=` | Nominatim geocoding & Indian preset cities search |
| `GET` | `/api/locations/reverse?lat=&lon=` | Reverse geocode coordinates to district/city |
| `GET` | `/api/locations/presets` | Quick Indian & global metropolitan hubs |
| `POST` | `/api/ai/recommendations` | Structured JSON guidance for location & health profile |
| `POST` | `/api/ai/chat` | Conversational Gemini AI Air Companion dialogue |
| `POST` | `/api/planner/generate` | Generates diurnal schedule mapped to hourly pollutant curve |
| `GET` | `/api/impact/summary` | User carbon savings, weekly trends, and milestone badges |
| `POST` | `/api/impact/activity` | Logs sustainable actions and computes $g\text{ CO}_2e$ avoided |
| `GET` | `/api/community/insights` | Collective civic challenges and educational guides |
| `GET` | `/api/community/reports` | Crowdsourced citizen pollution incident reports |
| `POST` | `/api/community/reports` | Submit a new citizen pollution report |
| `POST` | `/api/community/reports/:id/upvote` | Corroborate/upvote a citizen incident |
| `GET` | `/api/user/preferences` | Retrieve user sensitivity and commute preferences |
| `POST` | `/api/user/preferences` | Save user profile and notification thresholds |

---

## 7. Cloud Deployment Guide

### A. Deploy Frontend on Vercel
1. Push your code to GitHub.
2. In the Vercel Dashboard, select **Add New Project** and choose the repository.
3. Configure the build settings:
   - **Root Directory:** `client`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add the environment variable:
   - `VITE_API_URL`: `https://your-backend-service.onrender.com`
5. Click **Deploy**.

### B. Deploy Backend on Render
1. In Render Dashboard, select **New Web Service** and connect the repository.
2. Configure settings:
   - **Root Directory:** `server`
   - **Environment:** `Node`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
3. Add Environment Variables:
   - `PORT`: `5000`
   - `NODE_ENV`: `production`
   - `CLIENT_URL`: `https://your-breathewise-app.vercel.app`
   - `MONGODB_URI`: `mongodb+srv://<user>:<password>@cluster.mongodb.net/breathewise?retryWrites=true&w=majority`
   - `GEMINI_API_KEY`: `<your_gemini_api_key>`
4. Click **Create Web Service**.

### C. MongoDB Atlas Database
1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Create a database user and whitelist network access (`0.0.0.0/0` for cloud hosting).
3. Copy the standard connection string into your Render `MONGODB_URI`.

---

## 8. Data Sources & Scientific Transparency

- **Atmospheric Modeling:** [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api) incorporating European Copernicus Atmosphere Monitoring Service (CAMS) and ECMWF planetary boundary layer chemistry models.
- **Regulatory Framework:** Central Pollution Control Board (CPCB), Ministry of Environment, Forest and Climate Change, Government of India: [National Air Quality Index Technical Report](https://cpcb.nic.in/National-Air-Quality-Index/).
- **Geocoding & Cartography:** [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors and CARTO basemaps.
- **AI Decision Support:** Google Gemini 2.5 Flash via official `@google/genai` SDK.
- **Decarbonization Emission Factors:** Automotive Research Association of India (ARAI) vehicle emission benchmarks and US EPA GHG emission guidelines.

---

## 9. License & Medical Notice

This project is licensed under the MIT License.

**Medical Notice:** BreatheWise AI is an environmental exposure mitigation platform. It does not provide medical diagnoses, treatment plans, or pharmaceutical recommendations. Individuals experiencing acute respiratory or cardiac symptoms should seek immediate care from a qualified healthcare provider.
