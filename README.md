# LeadDesk Mini - Task A & B Completed

A client-ready, secure, and modern full-stack lead-capture application featuring a public landing page, database-backed authentication, and a real-time admin management dashboard.

Built with **Next.js 14 (App Router)**, **MongoDB (Mongoose)**, **bcryptjs**, **jose JWT**, and styled with **Vanilla CSS** modules.

---

## 🔑 Default Admin Credentials

When the app connects to the database for the first time, it automatically seeds default admin credentials:

- **Login URL**: `http://localhost:3000/admin/login` (or `/admin`, which auto-redirects unauthenticated users)
- **Email**: `admin@leaddesk.com`
- **Password**: `AdminPassword123!`

---

## 🗄️ Data Model Architecture

The database consists of two Mongoose models:

### 1. `Lead` Model ([models/Lead.js](file:///C:/Users/HP/todo/LeadDesk/models/Lead.js))
Stores lead inquiries captured from the public landing page:
- `name` (String, required, 2–100 chars): Full name of the client.
- `email` (String, required, lowercase, regex validated): Email address.
- `budgetRange` (String, required, Enum): One of `< $5k`, `$5k - $10k`, `$10k - $20k`, `$20k+`.
- `message` (String, required, 10–2000 chars): Requirements text.
- `status` (String, default: `New`, Enum): `New`, `Contacted`, or `Closed`.
- `createdAt` / `updatedAt` (Timestamps).

### 2. `User` Model ([models/User.js](file:///C:/Users/HP/todo/LeadDesk/models/User.js))
Stores administrator credentials securely:
- `name` (String, required): Admin's display name.
- `email` (String, required, unique, lowercase): Admin's email address.
- `password` (String, required): Hashed using `bcryptjs` (salt factor 10) in a Mongoose `pre('save')` hook. Includes an instance method `comparePassword(candidatePassword)`.
- `role` (String, default: `admin`).

---

## 🔒 Authentication & Security Architecture

LeadDesk Mini uses a production-grade session strategy designed for Next.js App Router and Edge Middleware:

```
[ Unauthenticated Request ] ---> [ Next.js Middleware (middleware.js) ]
                                          |
                        +-----------------+-----------------+
                        |                                   |
                Protected Route?                     Public Route? 
            (/admin/*, GET /api/leads)               (/, POST /api/leads, /admin/login)
                        |                                   |
           Has valid httpOnly JWT Cookie?                  ALLOW
             (leaddesk_token via jose)
            /                         \
         YES                           NO
          |                             |
        ALLOW               Redirect /admin -> /admin/login
                            Reject API -> 401 Unauthorized
```

### Security Highlights:
1. **No Plaintext Passwords**: All passwords are salted and hashed using `bcryptjs`.
2. **`httpOnly` Cookies**: JWT tokens are signed via `jose` and stored in `httpOnly`, `SameSite=Lax` cookies named `leaddesk_token`, preventing XSS token theft.
3. **Edge Middleware Protection ([middleware.js](file:///C:/Users/HP/todo/LeadDesk/middleware.js))**:
   - Intercepts requests to `/admin` and `/api/leads*`.
   - Allows public lead submissions (`POST /api/leads`).
   - Redirects unauthenticated page views to `/admin/login`.
   - Returns 401 Unauthorized for unauthenticated API access.
4. **Session Control**: Logout endpoint (`/api/auth/logout`) immediately clears the `httpOnly` cookie.

---

## 🛠️ Quick Start & Running Locally

1. **Spin up local MongoDB in Docker**:
   ```bash
   docker compose up -d
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Run Development Server**:
   ```bash
   npm run dev
   ```

4. **Access URLs**:
   - **Public Landing Page**: [http://localhost:3000](http://localhost:3000)
   - **Admin Login**: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)
   - **Admin Dashboard**: [http://localhost:3000/admin](http://localhost:3000/admin)

---

## 🧪 Verification Test Suite

The repository includes three automated test scripts:

1. **Authentication & Middleware Test**:
   ```bash
   node verify_auth.js
   ```
   *Verifies auto-seeding, 401 unauthorized blocks on protected routes, bcrypt password rejection, valid JWT cookie issuing, cookie-authenticated queries, and logout clearing.*

2. **API & Validation Test**:
   ```bash
   node verify_api.js
   ```
   *Verifies server-side validation error mapping (400), valid lead creation (201), database regex search (200), and status patching (200).*

3. **Database Integration Test**:
   ```bash
   node verify.js
   ```
   *Tests raw MongoDB Mongoose driver operations.*

---

## ☁️ Free-Tier Cloud Deployment Guide

### Step 1: Set up MongoDB Atlas
1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a Database User and set Network Access to `0.0.0.0/0` (allow Vercel serverless functions).
3. Copy your Connection String (e.g. `mongodb+srv://admin_user:password@cluster.mongodb.net/leaddesk_mini?retryWrites=true&w=majority`).

### Step 2: Deploy to Vercel
1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com).
3. Add Environment Variable:
   - `MONGODB_URI`: `<Your MongoDB Atlas Connection String>`
   - `JWT_SECRET`: `<A Random Super Secret String>`
4. Click **Deploy**.
