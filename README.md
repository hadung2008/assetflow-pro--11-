<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# AssetFlow Pro

AssetFlow Pro is a comprehensive asset management system designed for enterprises.

## Project Structure

The project is divided into two parts:
- **Client (Root)**: React/Vite frontend application.
- **Server (`/server`)**: Node.js/Express backend API connected to Supabase PostgreSQL.

## Getting Started

### 1. Install Dependencies

You need to install dependencies for both Client and Server.

**Client:**
```bash
npm install
```

**Server:**
```bash
npm run server:install
```

### 2. Configuration

- Set the `GEMINI_API_KEY` in `.env.local` for AI features.
- Database configuration is currently located in `server/db.js` (using a demo Supabase instance).

### 3. Run the Application

You typically need two terminal windows:

**Terminal 1: Start the Backend Server**
```bash
npm run server
```
*Server runs on port 5000.*

**Terminal 2: Start the Frontend Client**
```bash
npm run dev
```
*Client runs on port 3000.*

## Features

- **Asset Management**: Track lifecycle, location, and value.
- **Maintenance**: Manage tickets and work orders.
- **Auditing**: Digital inventory checks with QR code scanning (simulated).
- **AI Integration**: Gemini-powered reports and image analysis.
- **Role-based Access**: Custom roles and permissions.
