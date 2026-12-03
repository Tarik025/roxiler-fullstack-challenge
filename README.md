# Store Rating Platform

Full-stack web application where users can browse registered stores and submit ratings (1 to 5), with role-based dashboards for System Admin, Store Owner, and Normal User.

## Tech Stack
- **Frontend:** React, Vite, React Router, Tailwind CSS
- **Backend:** Node.js, Express
- **Database:** MySQL 8, Prisma

## Prerequisites
- Node.js (v20+)
- MySQL 8+

## Database Setup

1. Create two databases in MySQL (one main database and one shadow database for Prisma migrations):
```sql
CREATE DATABASE roxiler_fullstack_challenge;
CREATE DATABASE roxiler_fullstack_challenge_shadow;