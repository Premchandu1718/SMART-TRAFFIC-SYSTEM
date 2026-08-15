# 🚦 Smart Traffic System

A full-stack, multi-role smart city traffic management platform — real-time bus tracking, incident reporting, emergency dispatch, traffic signal control, IoT congestion monitoring, and parking/ticketing, all in one system.

Originally built as a MERN (MongoDB, Express, React, Node) app, the backend has since been migrated to **Java + Spring Boot**, while the **React** frontend was kept and adapted to the new API.

---

## ✨ Features

The app serves five distinct roles, each with their own dashboard and permissions:

| Role | Highlights |
|---|---|
| 👤 **Citizen** | Live bus tracking, route planner (OSRM routing), ticket booking, parking lookup & booking, incident/alert feed |
| 🚔 **Traffic Police** | Command center, congestion heatmap, incident triage & status workflow, signal override, officer roster, analytics |
| 🚌 **Transport Agency** | Fleet map, route & schedule management, driver management, passenger load analytics |
| 🚑 **Emergency Services** | Dispatch console, live vehicle tracking, green-corridor requests, hospital ER status, incident coordination |
| ⚙️ **Admin** | System-wide command center, user management, IoT device management, audit log, reports |

**Platform capabilities:**
- 🔐 JWT-based authentication with role-based route protection
- ⚡ Real-time updates over WebSocket/STOMP — live bus positions, incidents, alerts, IoT sensor data, signal changes, dispatch events
- 🗺️ Interactive maps (Leaflet + OpenStreetMap) for buses, incidents, vehicles, and sensors
- 🌦️ Live weather with a simple traffic-impact estimate
- 📊 Charts and analytics (Recharts) across transport, police, and admin views

---

## 🏗️ Tech Stack

**Backend**
- Java 25, Spring Boot 4
- Spring Web MVC, Spring Data JPA, Spring Security, Spring WebSocket
- MySQL
- JWT (jjwt)
- Lombok

**Frontend**
- React 18 (Create React App)
- React Router 6
- Axios
- STOMP over SockJS (`@stomp/stompjs`, `sockjs-client`) for real-time data
- Leaflet / React-Leaflet for maps
- Recharts for charts
- react-hot-toast, lucide-react, date-fns

---

## 📁 Project Structure

```
smart-traffic-system/
├── src/main/java/com/prem/smarttrafficsystem/
│   ├── controller/     # REST endpoints (transport, buses, incidents, police, emergency, admin, parking, tickets, weather...)
│   ├── service/        # Business logic
│   ├── entity/         # JPA entities & enums (BusStatus, IncidentType, OfficerStatus, etc.)
│   ├── dto/             # Request/response DTOs, grouped by domain
│   ├── config/          # Security, WebSocket, and API response wrapper config
│   └── repository/      # Spring Data JPA repositories
├── src/main/resources/
│   └── application.properties
└── frontend/
    └── src/
        ├── pages/        # Route-level pages, grouped by role (citizen/police/transport/emergency/admin)
        ├── components/common/  # Shared UI: maps, cards, forms, navbar, notifications
        ├── contexts/     # React Context providers (auth, sockets, buses, incidents, alerts, vehicles, signals, notifications)
        ├── hooks/
        ├── services/     # Axios API client
        └── utils/        # Formatting & display helpers
```

Every backend response is wrapped as `{ success, data }` (see `config/ApiResponseWrapper.java`), which the frontend unwraps consistently through `services/api.js` and the various Context providers.

---

## 🚀 Getting Started

### Prerequisites
- Java 25 (or a compatible JDK)
- Maven (or use the included `mvnw` wrapper)
- Node.js + npm
- MySQL running locally

### 1. Database
Create a MySQL database matching `spring.datasource.url` in `src/main/resources/application.properties` (defaults to `smart_traffic_system`), and update the username/password there to match your local setup.

### 2. Backend
```bash
# from the project root
./mvnw spring-boot:run
```
The API starts on **http://localhost:8080**. `spring.jpa.hibernate.ddl-auto=update` will create/update the schema automatically on first run.

### 3. Frontend
```bash
cd frontend
npm install
npm start
```
The app starts on **http://localhost:3000** and proxies API calls to `http://localhost:8080` (see the `proxy` field in `frontend/package.json`).

### 4. Log in
You can use the demo accounts displayed on the login page.

---

## 🔌 Real-Time Channels (WebSocket/STOMP)

| Topic | Payload |
|---|---|
| `/topic/iot` | Live traffic sensor snapshots (congestion level, speed, vehicle count) |
| `/topic/incidents/*` | New/updated incidents |
| `/topic/alerts/new` | New public alerts |
| `/topic/vehicles/*` | Emergency vehicle position/status updates |
| `/topic/buses/*` | Live bus location & occupancy |
| `/topic/signals/*` | Traffic signal state changes |
| `/topic/escalations` | Incident escalations |

---

## 🛠️ Status

Actively being developed as a learning project while transitioning from a MERN stack background to Java full-stack development. Contributions, issues, and suggestions are welcome.
