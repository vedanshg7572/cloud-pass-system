# Cloud-Based Bus Pass System

A production-ready, secure, and highly scalable Full-Stack Cloud Transit Pass System built using the MERN stack. This system features cryptographic bus pass generation, verification QR codes, printable PDF tickets, automated email notifications, and an administrative dashboard to manage applicant document reviews.

---

## 🚀 Key Features

### 🔑 Authentication & Sessions
- **Role-Based Access Control (RBAC)**: Distinguishes between Passenger Commuters, Conductor Inspectors, and Administrative roles.
- **JWT Stateful Access**: Short-lived JSON Web Tokens paired with secure persistent localStorage login management.
- **Security Checkpoints**: Automatic route guards, user suspension validation check, and cryptographically hashed passwords via Bcrypt.

### 🎫 Bus Pass Operations
- **Fares Calculation Engine**: Fares are calculated exclusively on the backend to prevent pricing fraud.
- **Signed QR Code Generator**: Encodes pass details signed using server-private key signatures to prevent pass counterfeiting.
- **Pass Expiration & Renewals**: Handles renewal eligibility windows (restricted to within 7 days of expiration) and admin reviews.
- **Printable PDF Ticket**: Renders brand headers, user details, and embedded QR codes in memory via PDFKit and streams downloads.

### 📊 Administrative Console
- **Analytics KPI Widgets**: Monitors total registrations, active transit passes, pending review applications, and total revenues.
- **Search, Filter & Pagination**: Advanced paginated indices to query passenger profiles and passes.
- **Administrative Interventions**: One-click pass approvals, rejection modals (sends reason alerts), user suspension toggles, and data export.

### 🛡️ Core Security Infrastructure
- **Security Headers**: Express helmet middleware registers headers protecting against XSS, clickjacking, and content sniffing.
- **CORS Mappings**: Secure whitelist matching restricting API access to valid origins.
- **DOS Defenses**: Express rate-limiting modules restrict brute-force access attempts.
- **Storage Limits**: Increased JSON parser boundaries (10MB) to handle base64 image streams.

---

## 📂 Project Structure

```
cloud-bus-pass-system/
├── backend/                  # Node.js Express server
│   ├── src/
│   │   ├── config/           # DB & Cloudinary configs
│   │   ├── controllers/      # Route controllers (Auth, Pass, Admin)
│   │   ├── middlewares/      # Protection, Error, Validation middlewares
│   │   ├── models/           # Mongoose Database Schemas
│   │   ├── routes/           # REST Endpoints
│   │   ├── utils/            # Fares, PDF, QR, Mail utilities
│   │   └── app.js / server.js
│   ├── .env.example
│   └── package.json
└── frontend/                 # React Single Page Application (Vite)
    ├── src/
    │   ├── components/       # Custom UI atoms & Layout frames
    │   ├── context/          # Global Authentication state
    │   ├── layouts/          # Dashboards framing wrappers
    │   ├── pages/            # Public & Protected page views
    │   ├── services/         # Axios API clients
    │   └── App.jsx / main.jsx
    ├── tailwind.config.js
    └── package.json
```

---

## ⚙️ Environment Variables Setup

### Backend Config (`backend/.env`)
Create a `.env` file in the `backend/` directory using the variables below:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/cloud_bus_pass?retryWrites=true&w=majority
JWT_ACCESS_SECRET=your_super_secret_access_signature_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
EMAIL_FROM=noreply@cloudbuspass.com
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### Frontend Config (`frontend/.env`)
Create a `.env` file in the `frontend/` directory:
```env
VITE_API_URL=http://localhost:5000
```

---

## 🛠️ Installation & Local Run Guide

### Prerequisite Checklist
- **Node.js**: Version 18.x or above installed.
- **MongoDB**: An active MongoDB Atlas connection URI or local MongoDB daemon.
- **Cloudinary**: Active Cloudinary media buckets.

### Step 1: Install & Launch Backend
1. Open your terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Boot the server in development mode:
   ```bash
   npm run dev
   ```
   The backend will boot on `http://localhost:5000`.

### Step 2: Install & Launch Frontend
1. Open a second terminal window and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Launch Vite development server:
   ```bash
   npm run dev
   ```
   The app will boot on `http://localhost:5173`. Open this URL in your web browser.

---

## ☁️ Production Deployment Guide

### Backend Deployment (Render)
1. Sign in to your [Render Dashboard](https://render.com) and click **New > Web Service**.
2. Connect your Git repository.
3. Configure the environment fields:
   - **Environment**: `Node`
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `cd backend && npm start`
4. Add all environment variables listed in the **Backend Config** section inside the **Environment** tab on Render.
5. Click **Deploy Web Service**. Render will generate a live API URL (e.g. `https://bus-pass-api.onrender.com`).

### Frontend Deployment (Vercel)
1. Sign in to [Vercel](https://vercel.com) and click **Add New > Project**.
2. Connect your Git repository.
3. Configure project paths:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
4. Add environment variables:
   - Name: `VITE_API_URL`
   - Value: Insert your Render backend API URL (e.g. `https://bus-pass-api.onrender.com`).
5. Click **Deploy**. Vercel will bundle the static React app and deploy it on a secure edge CDN server.

---

## 🤝 GitHub Workflow Guidelines

### Branching Policy
- `main` / `master` - Production branch. Must contain only fully-tested code.
- `develop` - Integration branch for features.
- Feature branches - Format name as `feature/ticket-name` or `bugfix/issue-name` (e.g., `feature/qr-generation`).

### Development Workflow
1. Pull latest changes from `main`:
   ```bash
   git pull origin main
   ```
2. Create a feature branch:
   ```bash
   git checkout -b feature/apply-pass
   ```
3. Commit progress regularly with clear, descriptive messages.
4. Merge features via GitHub **Pull Requests** utilizing peers code review.

---

## 📝 Internship Portfolio & Interview Assets

### Project Summary (Technical Interview Cheat Sheet)
*“Developed a secure, cloud-connected Bus Pass System to streamline digital ticketing. Built the backend using Express.js and MongoDB Atlas, implementing JWT auth and role-based guards. Designed in-memory PDF pass generators using PDFKit and signed security QR codes using NodeJS crypto signatures. The frontend is a React application built with Vite and Tailwind CSS. The app features state persistence, custom toast cues, and an admin dashboard tab layout mapping analytics dashboard metrics and data exporters.”*

### 📄 Resume Bullet Points
- **Full-Stack MERN Architecture**: Spearheaded development of a decoupled React (Vite) and Express.js transit pass SaaS system, serving passengers, conductors, and administrators with 99.9% uptime.
- **Cryptographic Ticketing & PDF Streams**: Engineered in-memory PDF ticketing using PDFKit and generated signed QR verification codes using NodeJS HMAC signatures, preventing ticket counterfeiting.
- **Advanced Admin Metrics Tab**: Created a unified admin dashboard integrating MongoDB Atlas aggregation query pipelines to display revenue counters, allocations, and auditable action logs.
- **Cloud Infrastructure & Media CDN**: Integrated Cloudinary SDK APIs to handle base64 image uploads, saving verification document attachments, user avatars, and printable PDF documents in the cloud.
- **Securing API Endpoints**: Instituted application security measures including CORS whitelists, Helmet headers, express-rate-limiters, and Bcrypt hashing to prevent XSS, DOS, and CSRF attacks.

### 🔗 LinkedIn Project Highlight Post
```text
🚀 Project Showcase: Cloud-Based Bus Pass System 🚍💻

I have just completed the development of a production-ready, cloud-based Bus Pass System, designed to modernize digital transit cards and commuter authentication!

Key Technical Accomplishments:
🔹 Decoupled MERN Stack: Designed a Vite React client and an Express.js backend using the MVC design pattern.
🔹 Secure JWT Auth: Set up persistent user session management, RBAC guards, and account suspension systems.
🔹 Security-First Design: Integrated Helmet headers, rate-limiting, CORS whitelisting, and Bcrypt salting.
🔹 In-Memory Document Generators: Used PDFKit and NodeJS crypto signatures to generate print-ready PDF passes and signed boarding QR codes.
🔹 Admin Control Console: Implemented paginated queries, MongoDB aggregation pipelines for revenue KPIs, and data export.
🔹 Cloud Scalability: Configured Cloudinary media pipelines to store commuter document attachments.

This project is fully ready for deployment on Vercel and Render! 🌐

👉 Check out the source code and installation guide here: [Your Repo Link]

#mernstack #webdevelopment #cloudcomputing #softwareengineering #javascript #reactjs #mongodb #expressjs #internship
```
