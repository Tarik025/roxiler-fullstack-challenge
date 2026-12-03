# Store Rating App

I made this app where users can rate stores from 1 to 5. There are three roles, admin, normal user and store owner, and all of them use the same login page.

## What it can do

### Admin

- See the total number of users, stores and ratings
- Add users (admin, store owner or normal user)
- Add stores and pick an owner for each store
- Search, filter and sort the users and stores tables
- Open a user to see details. For a store owner it also shows the average rating of their stores

### Normal user

- Sign up and log in
- Search stores by name or address
- See the overall rating of a store and my own rating
- Give a rating from 1 to 5, or change it later
- Change password and log out

### Store owner

- See my stores and their average rating
- See which users rated my stores (can sort by name, email, rating or date)
- Change password and log out

## Tech used

React, Vite, React Router, Axios and Tailwind CSS for the frontend. Node.js, Express, express-validator, bcrypt and jsonwebtoken for the backend. MySQL 8 with Prisma 7 for the database.

## How to run it

### Database

Make two empty databases in MySQL. One is for the app and the other is the shadow database that Prisma needs for migrations.

```sql
CREATE DATABASE store_rating;
CREATE DATABASE store_rating_shadow;
```

You need MySQL 8.0.16 or newer, because the migration adds a check that rating must be between 1 and 5.

### Backend

I used Node.js 24. Vite and Prisma also support Node 20+ and 22+, but I only tried it on 24.

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Open `backend/.env` and fill these:

- `DATABASE_URL` and `SHADOW_DATABASE_URL` with your MySQL user, password and the two database names
- `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET`, two different random strings of at least 32 characters
- `SEED_PASSWORD`, any password for the demo accounts. It must be 8 to 16 characters with one capital letter and one special character

You can make a secret with this command (run it two times, one for each secret):

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

`PORT` (default 5000) and `FRONTEND_ORIGIN` (default http://localhost:5173) are also read from `.env`.

Then run:

```powershell
npm run db:migrate
npm run db:generate
npm run seed
npm run dev
```

The seed can be run again. It just updates the same users, and their password will become the current `SEED_PASSWORD`.

### Frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173. The frontend calls the API at http://localhost:5000/api by default.

## Test logins

The seed makes these accounts, and all of them use the `SEED_PASSWORD` from your `.env`:

- Admin: admin@storerating.com
- Store owners: rajendra.agrawal@gmail.com and sunita.maheshwari@yahoo.com
- Normal user: rohit.sharma92@gmail.com

There are 3 stores. Rajendra has two and Sunita has one. Sunita's store has no ratings, so I can check how an empty rating looks.

## Screenshots
![Admin users](screenshots/admin-users.png)
![Store list](screenshots/user-stores.png)
![Owner ratings](screenshots/owner-ratings.png)

## Folders

```text
backend/
  prisma/        schema, migrations and seed
  src/
    config/      database and constants
    controllers/
    middleware/  login check, roles, validation, errors
    routes/
    services/    the database work
    validators/
frontend/
  src/
    api/         axios setup
    components/  layout and route protection
    context/     login state
    pages/       admin, user, owner and login pages
```

## How login works

After login the server sets two cookies: an access token (15 minutes) and a refresh token (3 days). Both are `httpOnly`, so JavaScript can't read them. The backend checks the role from the database on every request, and not from the token. The access token can also be sent as `Authorization: Bearer <token>`, which I used for testing in Postman.

The cookies use `SameSite=Lax`, so the browser does not send them on requests from other sites. This works because the frontend and backend run on localhost. If they are hosted on different domains, the cookie settings would need to change.

## API

- `POST /api/auth/signup`, `POST /api/auth/login`: anyone
- `POST /api/auth/refresh`, `POST /api/auth/logout`: uses the cookies, logout works even if the access token has expired
- `GET /api/auth/me`, `PATCH /api/auth/change-password`: any logged in user
- `/api/admin/...`: admin only (dashboard, users, user details, stores, and creating users and stores)
- `GET /api/stores`, `PUT /api/stores/:storeId/rating`: normal user
- `GET /api/owner/dashboard`, `GET /api/owner/ratings`: store owner

## Things I assumed

The assignment did not say these clearly, so I decided them myself:

- One store owner can have many stores, but a store has only one owner
- "Rating" in the admin store list is the average of that store. For a store owner in the user details it is the average of all ratings across their stores
- A store with no ratings shows "No ratings yet"
- The name rule (20 to 60 characters) is also used for store names. Address is required (max 400)
- Only the admin can create stores and store owner accounts. Only normal users can rate
- One rating per user per store, rating again updates the old one
- Duplicate email gives a 409 error and emails are saved in lowercase
- Sorting works only on fixed fields, and there are no delete features
