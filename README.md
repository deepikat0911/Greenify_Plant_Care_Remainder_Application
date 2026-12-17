# Greenify — Plant Care Reminder

Greenify is a full-stack plant-care application that helps people organize their home garden, keep plant details in one place, and stay consistent with watering and other care routines.

## Features

- Secure account registration and login using hashed passwords and JWT authentication.
- Personal plant collection with create, view, update and delete operations.
- Store species, location, watering interval, last-watered date and care notes.
- Create care reminders for watering, fertilizing, pruning, repotting and other tasks.
- Mark reminders complete and review upcoming, overdue and completed tasks.
- Dashboard summary, plant search and responsive layout for desktop and mobile.
- PostgreSQL database with user-owned records and cascading cleanup.

## Technology

- **Frontend:** React, Vite, JavaScript, CSS
- **Backend:** Node.js, Express.js, REST API
- **Database:** PostgreSQL (Neon recommended for hosted deployment)
- **Authentication:** JSON Web Tokens (JWT), bcrypt
- **Deployment:** Vercel

## Project structure

```text
greenify/
├── api/
│   ├── index.js
│   ├── app.js
│   ├── db.js
│   ├── middleware/auth.js
│   └── routes/
│       ├── auth.js
│       ├── plants.js
│       └── reminders.js
├── database/
│   ├── schema.sql
│   └── seed.sql
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── .env.example
├── index.html
├── package.json
├── server.js
├── vercel.json
└── vite.config.js
```

## Run locally

### 1. Requirements
Install Node.js 18 or later and create a PostgreSQL database (local PostgreSQL or Neon).

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Copy `.env.example` to `.env` and set:
```env
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_long_random_secret
PORT=5000
```
Keep `.env` private. Never commit real credentials to GitHub.

### 4. Create database tables
Open your PostgreSQL provider's SQL editor (or pgAdmin Query Tool), select your Greenify database, and execute the complete contents of `database/schema.sql`.

### 5. Start the application
```bash
npm run dev
```
Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The Vite development server forwards `/api` requests to Express on port 5000.

For a production-style local run:
```bash
npm run build
npm start
```

## Deploy to Vercel

1. Push the complete project folder to a GitHub repository.
2. Create a PostgreSQL database on Neon. Choose a region close to your users and copy the pooled connection string. Keep the `sslmode=require` parameter.
3. Run `database/schema.sql` once in the Neon SQL Editor.
4. Import the GitHub repository into Vercel.
5. In **Project → Settings → Environment Variables**, add:
   - `DATABASE_URL` — Neon PostgreSQL connection string.
   - `JWT_SECRET` — a long, unique random secret.
6. Deploy. Vercel uses `vercel.json` to build the Vite frontend and route `/api/*` requests to the Express serverless function.
7. Open the deployed URL, create an account and add a plant to verify the database connection.

No separate frontend API URL is required because the client calls the same-origin `/api` routes.

## API endpoints

All plant and reminder endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/health` | API health check |
| GET / POST | `/api/plants` | List or add plants |
| PATCH / DELETE | `/api/plants/:id` | Update or delete a plant |
| GET / POST | `/api/reminders` | List or create reminders |
| PATCH | `/api/reminders/:id/complete` | Toggle reminder completion |
| DELETE | `/api/reminders/:id` | Delete a reminder |

## Security and production notes

- Passwords are hashed with bcrypt; plain-text passwords are never stored.
- JWT secrets and database credentials belong in environment variables.
- API queries are parameterized to reduce SQL injection risk.
- Each plant and reminder query is scoped to the authenticated user.
- Use HTTPS and a strong, randomly generated `JWT_SECRET` in production.
- This starter schedules and tracks reminders inside the app. It does not send push notifications, SMS or email in the background. Those require a notification provider and a scheduled job/cron integration.

## Project goal

Plant owners often forget when a plant was last watered or which care task is due next. Greenify brings plant profiles and care schedules together in one simple workspace, helping users build consistent plant-care habits and reduce avoidable plant neglect.
