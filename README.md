# Mentor AI — Your Personal Productivity Coach

A modern AI-powered task management web app that acts as a personal mentor and productivity coach — not just a to-do list.

## Features

- **AI Schedule Generator** — describe your day naturally; get an optimized plan with reasons
- **AI Mentor Chat** — coach, planner, and friend in one conversation
- **Smart Reschedule** — rebuild remaining tasks when plans change
- **Daily Timeline** — color-coded schedule with status
- **Reminders** — Socket.io live alerts + browser notifications + optional email
- **Night Review** — reflect and generate tomorrow’s plan
- **Analytics & Calendar** — productivity graphs, streaks, monthly view
- **Auth** — JWT, bcrypt, protected routes, forgot/reset password
- **Premium UI** — dark glassmorphism, Framer Motion, responsive layouts

## Tech Stack

| Layer    | Stack |
|----------|--------|
| Frontend | React (Vite), TailwindCSS, Framer Motion, Chart.js, React Router, Axios, Socket.io-client |
| Backend  | Node.js, Express, MongoDB, Mongoose, JWT, Socket.io, bcrypt |
| AI       | OpenAI API (local fallback when no key is set) |

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB running locally (or Atlas URI)

```bash
# Ensure MongoDB is up
mongod
```

### 1. Server

```bash
cd server
cp .env.example .env   # if needed
npm install
npm run dev
```

API: `http://localhost:5000`

### 2. Client

```bash
cd client
cp .env.example .env   # if needed
npm install
npm run dev
```

App: `http://localhost:5173`

### Environment

**Server `.env`**

| Variable | Purpose |
|----------|---------|
| `MONGODB_URI` | Mongo connection |
| `JWT_SECRET` | Token signing |
| `OPENAI_API_KEY` | Optional — without it, smart fallbacks are used |
| `CLIENT_URL` | CORS origin (`http://localhost:5173`) |
| `EMAIL_*` | Optional SMTP for reset + email reminders |

**Client `.env`**

```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## API Map

- `POST /api/auth/signup|login|logout|forgot-password|reset-password`
- `GET /api/auth/me`
- `GET|PUT /api/user/profile` · `DELETE /api/user/account`
- `GET|POST /api/tasks` · complete / skip / missed
- `POST /api/ai/generate-schedule|reschedule|chat|daily-review|tomorrow-plan`
- `GET /api/analytics` · `/api/analytics/calendar`
- `GET /api/notifications`

## Project Structure

```
client/   # React frontend (pages, layouts, components, context, services)
server/   # Express API (controllers, models, routes, services, middleware)
```

## Notes

- Without an OpenAI key the app still works using a high-quality fallback planner and mentor replies.
- Reminder engine polls every 30s and emits Socket.io events to `user:{id}` rooms.
- Architecture is ready for voice input, calendar sync, Pomodoro, gamification, and React Native.

## License

ISC
