# Store Rating Platform

Full-stack web application for rating registered stores (1–5) with role-based access for System Admin, Store Owner, and Normal User.

## Stack
- Frontend: React (Vite), Tailwind CSS
- Backend: Node.js, Express
- Database: MySQL 8, Prisma ORM

## Backend Setup

1. Create two MySQL databases (main DB and a shadow DB for Prisma migrations).
2. Install dependencies and configure environment variables:
   ```bash
   cd backend
   npm install