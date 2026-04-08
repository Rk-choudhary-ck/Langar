# 🪷 Guru ka Langar — ਗੁਰੂ ਕਾ ਲੰਗਰ

Community-powered langar finder. React + Node.js + MySQL.

---

## What's New (v2)

| Change | Detail |
|---|---|
| ✅ Register then Login | Separate register page → OTP login flow |
| ✅ Email OR Phone | Choose email or mobile at registration & login |
| ✅ MySQL (not PostgreSQL) | mysql2 driver, no PostGIS — pure Haversine math |
| ✅ Confirm + Report buttons | Both buttons on every pending langar |
| ✅ Report on approved too | Report button visible on live langars as well |
| ✅ 5-day ahead scheduling | Date chips for today → +5 days |
| ✅ 5 langar max per user | Server + UI enforce the limit |
| ✅ Strike system (not auto-block) | 2 reports = rejected + 1 strike; 3 strikes = suspended |

---

## Features

| Feature | How it works |
|---|---|
| 📱 Register + Login | Register first → then OTP login (email or phone) |
| 🛡️ Verification | 2 confirms → approved; 2 reports → rejected |
| 🚩 Report button | On both pending and approved langars |
| ⚖️ Strike system | Rejected fake = 1 strike. 3 strikes = account suspended |
| 📅 5 days ahead | Add langar for today or up to 5 days in future |
| 🔢 5 langar limit | Max 5 active (pending+approved) langars per user |
| 🗺️ 5 km nearby | Haversine distance filter, no PostGIS needed |
| 🕛 Auto cleanup | Midnight cron deletes expired langars |

---

## Setup

### 1. Database (MySQL)

```bash
# Create DB
mysql -u root -p -e "CREATE DATABASE guru_ka_langar;"

# Run schema
mysql -u root -p guru_ka_langar < server/db/schema.sql
```

### 2. Server

```bash
cd server
npm install
cp .env.example .env
# Fill in .env values
npm run dev
```

### 3. Client

```bash
cd client
npm install
npm run dev
# Opens at http://localhost:5173
```

---

## Environment Variables

```env
PORT=5000
CLIENT_URL=http://localhost:5173
JWT_SECRET=your_long_random_secret

# MySQL
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=guru_ka_langar

# Email (Gmail App Password)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=you@gmail.com
MAIL_PASS=your_app_password

# SMS — MSG91 (India)
MSG91_AUTH_KEY=...
MSG91_TEMPLATE_ID=...
```

> **Dev mode:** No SMS/email configured? OTPs print to the server console automatically.

---

## User Flow

```
Register (name + email/phone)
       ↓
Request OTP (sent to email or phone)
       ↓
Enter OTP → Logged in (JWT, 30 days)
       ↓
Add Langar (GPS + address + date within 5 days)
       ↓
Status: PENDING — visible only on /verify page
       ↓
2 confirms  →  APPROVED  →  Live on map 🗺️
2 reports   →  REJECTED  →  Poster gets 1 strike ⚡
                             3 strikes = account suspended 🚫
```

---

## API Reference

### Auth
| Method | Endpoint | Body |
|---|---|---|
| POST | `/api/auth/register` | `{ name, login_type, email?, phone? }` |
| POST | `/api/auth/send-otp` | `{ login_type, email?, phone? }` |
| POST | `/api/auth/verify-otp` | `{ login_type, email?, phone?, otp }` |
| GET  | `/api/auth/me` | — (Bearer token) |

### Langars
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/langars` | All approved (today + tomorrow) |
| GET | `/api/langars/nearby?lat=&lng=&radius=5` | Within radius km |
| GET | `/api/langars/pending` | Pending needing votes (auth) |
| GET | `/api/langars/my` | My submissions (auth) |
| POST | `/api/langars` | Submit new (auth, multipart) |
| POST | `/api/langars/:id/verify` | `{ verdict: confirm\|report }` (auth) |

---

## License
MIT — Built with ❤️ for the Punjabi community 🙏
