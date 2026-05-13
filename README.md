# Jayalath Jewelry — Admin Management System

A full-stack jewelry shop management system with dual-role admin panel featuring distinct visual themes.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript + Vite |
| State | Zustand + React Query |
| Charts | Recharts |
| Forms | React Hook Form + Zod |
| Animation | Framer Motion |
| Backend | Spring Boot 3.2 + Java 17 |
| Security | Spring Security + JWT |
| Database | MySQL 8.0 |
| Realtime | WebSocket (STOMP) |
| PDF | iText 8 |
| Docs | Springdoc OpenAPI (Swagger) |

## Prerequisites

- Node 18+
- Java 17+ (JDK)
- Docker Desktop

## Quick Start

### 1. Clone and configure

```bash
cp .env.example .env
# Edit .env if needed (defaults work out of the box)
```

### 2. Start MySQL + phpMyAdmin

```bash
npm run db:up
```

Wait ~15 seconds for MySQL to initialise and run the schema + seed data.

### 3. Start the backend

```bash
npm run dev:backend
```

Spring Boot starts on **http://localhost:8080**

### 4. Install frontend dependencies

```bash
npm run install:all
```

### 5. Start the frontend

```bash
npm run dev:frontend
```

Vite starts on **http://localhost:5173**

---

## Default Credentials

| Role | Email | Password |
|------|-------|----------|
| **Super Admin** | superadmin@jewelryadmin.com | Admin@123 |
| **Admin** | admin@jewelryadmin.com | Admin@123 |

---

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start frontend + backend concurrently |
| `npm run dev:frontend` | Start Vite dev server only |
| `npm run dev:backend` | Start Spring Boot only |
| `npm run build:frontend` | Production build (dist/) |
| `npm run build:backend` | JAR build (target/) |
| `npm run db:up` | Start MySQL + Adminer |
| `npm run db:down` | Stop containers |
| `npm run db:reset` | Wipe volumes + restart MySQL |
| `npm run db:logs` | Stream MySQL logs |
| `npm run docker:up` | Start all containers |
| `npm run docker:down` | Stop all containers |
| `npm run docker:rebuild` | Full rebuild with fresh volumes |

---

## URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8080 |
| Swagger UI | http://localhost:8080/swagger-ui.html |
| Adminer (DB GUI) | http://localhost:8081 |

---

## Theme System

### Super Admin — "Dark Luxury / Obsidian Gold"
- Deep obsidian background with gold Art Deco accents
- Playfair Display + DM Sans fonts
- Gold gradient charts, glass morphism cards
- Art Deco corner ornaments on stat cards
- bg-1.jpg applied as hero texture

### Admin — "Clean Slate / Champagne Professional"
- Warm off-white background, slate blue + teal palette
- Cormorant Garamond + Plus Jakarta Sans fonts
- Clean white cards with subtle shadows
- bg-2.jpg as soft welcome panel background

### Login Page — "Jewel Box Noir"
- Split-screen: dark luxury left panel + glassmorphic form right
- bg-3.jpg with 75% dark overlay
- Floating animated diamond particles
- Gold animated submit button

---

## Mock Payment Gateway

The `MockPaymentGatewayService` simulates a real payment gateway:
- **500ms artificial delay** on every call
- **5% random failure rate** to simulate gateway errors
- Generates mock transaction IDs (`TXN-XXXX-XXXX`)
- All transactions logged to the `payments` table
- Refund processing available to Super Admin only

---

## Database Reset

To wipe all data and re-seed:

```bash
npm run db:reset
```

This destroys the MySQL volume and re-runs `01-schema.sql`.

---

## Role Permissions

| Feature | Super Admin | Admin |
|---------|-------------|-------|
| View dashboard | ✅ Full | ✅ Limited |
| Manage products | ✅ | ✅ |
| Create/delete users | ✅ | ❌ |
| View orders | ✅ | ✅ |
| Process refunds | ✅ | ❌ |
| Reply to messages | ✅ | View only |
| Change all settings | ✅ | Limited keys |
