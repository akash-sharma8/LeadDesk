# LeadDesk Mini

A premium, modern, and responsive full-stack lead-capture application featuring a public landing page and a live pipeline management dashboard.

Built using **Next.js (App Router)**, **MongoDB (Mongoose)**, and styled entirely with **Vanilla CSS** modules for maximum design control, responsiveness, and premium obsidian-purple glassmorphic visuals.

## 🚀 Key Features
1. **Public Landing Page (`/`)**: 
   - A highly engaging design with ambient glows, typography, and hover micro-animations.
   - Interactive Lead Capture Form: Name, Email, Budget Range, and Message.
   - **Real-Time Client-side Validation**: Instant feedback on blur and focus actions.
   - **Server-side Validation**: Fallback validation mapping directly to input borders to catch invalid submissions.
2. **MongoDB Data Store**:
   - Dockerized local database setup.
   - Schema validation with structured constraints.
3. **Admin Panel (`/admin`)**:
   - A modern pipeline tracking interface.
   - Summary statistics cards: Total, New, Contacted, and Closed leads.
   - **Database-Level Search**: Instant live matching across Name and Email fields.
   - **Status Toggle**: Seamless dropdown pills updating database records in real-time.

---

## 🛠️ Tech Stack & Setup
- **Framework**: Next.js 14.2.5 (App Router, JavaScript)
- **Database**: MongoDB via Mongoose
- **Infra**: Docker Compose
- **Package Manager**: Yarn

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/), [Docker Desktop](https://www.docker.com/), and [Yarn](https://classic.yarnpkg.com/lang/en/) installed.

### Installation & Launch

1. **Clone & Access Folder**:
   ```bash
   cd C:\Users\HP\todo\LeadDesk
   ```

2. **Spin up local MongoDB in Docker**:
   ```bash
   docker compose up -d
   ```

3. **Install Dependencies**:
   ```bash
   yarn install
   ```

4. **Run Development Server**:
   ```bash
   yarn dev
   ```
   Open [http://localhost:3000](http://localhost:3000) for the public landing page and [http://localhost:3000/admin](http://localhost:3000/admin) for the admin dashboard.

---

## 🧪 Verification & Testing

This project includes two automated verification scripts to ensure complete backend and integration correctness:

1. **Database Integration Test**:
   ```bash
   node verify.js
   ```
   *Connects to MongoDB container, inserts a verification record, validates schema integrity, toggles status, and cleans up.*

2. **HTTP API Integration Test**:
   ```bash
   node verify_api.js
   ```
   *Executes HTTP client validation tests. Validates that server-side validation blocks invalid payloads (returns 400), inserts valid leads (returns 201), queries search matching, patches status toggles, and verifies persistence.*

---

## 📦 Publishing to GitHub

To deliver this task as a public repository, run the following commands in the directory:

```bash
# Initialize git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: LeadDesk Mini full stack capture app"

# Create a public repository on github.com, then run:
git branch -M main
git remote add origin <your-public-github-repo-url>
git push -u origin main
```
