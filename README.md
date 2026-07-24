# LeadDesk Mini - Task A & B Completed (NextAuth.js Edition)

A client-ready, secure, and modern full-stack lead-capture application featuring a public landing page, **NextAuth.js (v4)** database-backed authentication, and a real-time admin management dashboard.

Built with **Next.js 14 (App Router)**, **MongoDB (Mongoose)**, **NextAuth.js (`next-auth`)**, **bcryptjs**, and styled with **Vanilla CSS** modules.

---

## 🔑 Default Admin Credentials

When the app connects to the database for the first time, it automatically seeds default admin credentials:

- **Login URL**: `http://localhost:3000/admin/login` (or `/admin`, which auto-redirects unauthenticated users)
- **Email**: `admin@leaddesk.com`
- **Password**: `AdminPassword123!`

---

## 🔒 NextAuth.js Architecture

Authentication is powered by **NextAuth.js** using a custom `CredentialsProvider` and JWT session strategy:

```
[ Unauthenticated Request ] ---> [ Next.js Middleware (middleware.js) ]
                                          |
                        +-----------------+-----------------+
                        |                                   |
                Protected Route?                     Public Route? 
            (/admin/*, GET /api/leads)            (/, POST /api/leads, /admin/login, /api/auth/*)
                        |                                   |
           Has valid NextAuth Session Token?               ALLOW
               (getToken via next-auth/jwt)
            /                         \
         YES                           NO
          |                             |
        ALLOW               Redirect /admin -> /admin/login
                            Reject API -> 401 Unauthorized
```

### Highlights:
1. **NextAuth Catch-All Route ([app/api/auth/[...nextauth]/route.js](file:///C:/Users/HP/todo/LeadDesk/app/api/auth/[...nextauth]/route.js))**:
   - Implements `CredentialsProvider` with `authorize()` verifying `bcryptjs` hashed passwords in MongoDB.
   - Session Strategy: `jwt` with 24-hour expiration.
   - Custom Pages: `signIn: '/admin/login'`.
   - Callbacks: passes `role` and `id` to the session user object.
2. **Client SessionProvider ([app/providers.js](file:///C:/Users/HP/todo/LeadDesk/app/providers.js))**:
   - Wraps the application root layout with `<SessionProvider>` from `next-auth/react`.
3. **Client Hooks ([app/admin/login/page.js](file:///C:/Users/HP/todo/LeadDesk/app/admin/login/page.js) & [app/admin/page.js](file:///C:/Users/HP/todo/LeadDesk/app/admin/page.js))**:
   - Login uses `signIn('credentials', { email, password, redirect: false })`.
   - Admin panel displays active user email via `useSession()`.
   - Logout uses `signOut({ callbackUrl: '/admin/login' })`.
4. **NextAuth Edge Middleware ([middleware.js](file:///C:/Users/HP/todo/LeadDesk/middleware.js))**:
   - Intercepts requests to `/admin` and `/api/leads*` using `getToken()` from `next-auth/jwt`.
   - Allows public lead capture (`POST /api/leads`).
   - Redirects unauthenticated page views to `/admin/login`.
   - Rejects unauthenticated API calls with HTTP 401 Unauthorized.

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

1. **NextAuth.js Auth & Middleware Test**:
   ```bash
   node verify_nextauth.js
   ```
   *Verifies NextAuth CSRF token/cookie generation, 401 unauthorized blocks, invalid credential rejection, valid Credentials login issuing `next-auth.session-token`, protected data access, and `/api/auth/session` user profile retrieval.*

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
2. Create a Database User and set Network Access to `0.0.0.0/0`.
3. Copy your Connection String (e.g. `mongodb+srv://admin_user:password@cluster.mongodb.net/leaddesk_mini?retryWrites=true&w=majority`).

### Step 2: Deploy to Vercel
1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com).
3. Add Environment Variables:
   - `MONGODB_URI`: `<Your MongoDB Atlas Connection String>`
   - `NEXTAUTH_SECRET`: `<A Random Super Secret String>`
   - `NEXTAUTH_URL`: `https://<your-vercel-app-name>.vercel.app`
4. Click **Deploy**.
