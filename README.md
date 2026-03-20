# 🚗 AutoConfig — Vehicle Configuration & Pricing System

A full-stack automotive configurator inspired by Tata Motors' website, built with:
- **Frontend**: React 18 + Vite (premium editorial design)
- **Backend**: Java 17 + Spring Boot 3 (REST API)
- **Database**: MySQL 8.0 (fully seeded)
- **Infrastructure**: Docker + Docker Compose

---

## Architecture

```
Browser (React)  :3000
       │
       │ HTTP
       ▼
Spring Boot API  :8080
  /api/models         → GET all car models
  /api/colors         → GET colour options
  /api/lights         → GET lighting options
  /api/mirrors        → GET mirror options
  /api/tyres          → GET tyre options
  /api/features       → GET interior features
  /api/locations      → GET cities with tax info
  /api/quote          → POST calculate on-road price
  /api/orders         → POST place order
  /api/admin/*        → POST add new options (no auth, add yourself)
       │
       │ JDBC
       ▼
MySQL 8.0        :3306
  car_models, colors, light_types, mirror_types,
  tyre_types, interior_features, locations, orders
```

## On-Road Price Calculation

```
On-Road Price = Base Price
              + Colour Premium
              + Lighting Upgrade
              + Mirror Upgrade
              + Tyre Upgrade
              + Selected Interior Features
              ─────────────────── (Ex-Showroom)
              + GST (28% on ex-showroom)
              + RTO Charge (city-specific fixed)
              + Insurance (% of base price)
              ═══════════════════
              = TOTAL ON-ROAD PRICE
```

---

## Quick Start

```bash
cd autoconfig
docker compose up --build
```

| Service  | URL |
|----------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8080/api |
| Swagger UI | http://localhost:8080/api/swagger-ui.html |

> First startup takes ~3–5 minutes (Maven downloads dependencies, MySQL seeds data).

---

## Local Development

**Backend (Java 17 + Maven required):**
```bash
cd backend
# Make sure MySQL is running locally first
mvn spring-boot:run
```

**Frontend (Node 20+ required):**
```bash
cd frontend
npm install
VITE_API_URL=http://localhost:8080/api npm run dev
```

---

## Updating the Database (Add New Options)

### Via REST API (Admin endpoints)
```bash
# Add a new car model
curl -X POST http://localhost:8080/api/admin/models \
  -H "Content-Type: application/json" \
  -d '{"name":"Punch EV","variant":"Empowered+","segment":"SUV","basePrice":1199000,"description":"100% electric Punch with 421km range"}'

# Add a new colour
curl -X POST http://localhost:8080/api/admin/colors \
  -H "Content-Type: application/json" \
  -d '{"name":"Seaweed Green","hexCode":"#4a7c5a","finish":"Pearl","price":20000}'

# Add a new interior feature
curl -X POST http://localhost:8080/api/admin/features \
  -H "Content-Type: application/json" \
  -d '{"name":"Rear Dashcam","category":"Safety","description":"1080p rear camera with loop recording","price":9000}'

# Add a new city
curl -X POST http://localhost:8080/api/admin/locations \
  -H "Content-Type: application/json" \
  -d '{"city":"Surat","state":"Gujarat","country":"India","taxRate":28.00,"rtoCharge":58000,"insurancePct":3.5}'
```

### Via MySQL directly
```bash
docker exec -it autoconfig-mysql mysql -uroot -pautoconfig123 autoconfig
```
Then run any INSERT statement.

---

## API Reference

### POST /api/quote
```json
{
  "modelId": 1,
  "colorId": 3,
  "lightTypeId": 3,
  "mirrorTypeId": 3,
  "tyreTypeId": 3,
  "featureIds": [1, 6, 11, 16],
  "locationId": 1
}
```
**Response:**
```json
{
  "modelName": "Nexon",
  "modelVariant": "XZ+ Dark",
  "basePrice": 1320000,
  "colorPrice": 1200,
  "lightPrice": 25000,
  "subtotalBeforeTax": 1423200,
  "taxRate": 28.0,
  "taxAmount": 398496,
  "rtoCharge": 85000,
  "insuranceAmount": 46200,
  "totalOnRoadPrice": 1952896
}
```

---

## Pre-loaded Data Summary

| Category | Options |
|----------|---------|
| Car Models | 15 (Nexon, Harrier, Tiago, Tigor, Safari, Punch, Altroz, Curvv, Curvv EV) |
| Colours | 10 (Obsidian Black, Arctic White, Plasma Blue, Flame Red, etc.) |
| Lighting | 6 (Halogen → Matrix LED → Laser) |
| Mirrors | 6 (Manual → IRVM Auto-Dimming + 360 Cam) |
| Tyres | 6 (Standard Radial → All-Season Pirelli) |
| Interior Features | 22 across 5 categories |
| Cities | 12 (Mumbai, Delhi, Bangalore, Chennai, etc.) |

---

## DevOps Pipeline Notes

For your DevOps project, this stack is Docker Compose ready. To push to registry:

```bash
# Tag and push
docker compose build
docker tag autoconfig-backend:latest yourusername/autoconfig-backend:v1.0
docker tag autoconfig-frontend:latest yourusername/autoconfig-frontend:v1.0
docker push yourusername/autoconfig-backend:v1.0
docker push yourusername/autoconfig-frontend:v1.0
```

Environment variable overrides for different environments:
```bash
# Production
DB_PASSWORD=strongprod123 VITE_API_URL=https://api.yourdomain.com/api docker compose up
```
