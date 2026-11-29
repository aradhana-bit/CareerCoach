# CareerCoach

CareerCoach is a career-development platform for students and working professionals. Create a profile, define a target role, and generate an AI-assisted roadmap with practical milestones.

**Live app:** https://careercoach-three.vercel.app  
**API:** https://careercoach-api-y5py.onrender.com

## Features

- Separate student and professional onboarding
- Secure registration and sign-in with bcrypt password hashing and JWT sessions
- Persistent career profiles backed by PostgreSQL
- Profile completion and skills dashboard
- AI-generated career roadmaps with milestones, skill gaps and weekly habits
- Resume structure analyzer with section checks and improvement suggestions (runs locally in the browser)
- Target-role skill gap checklist based on profile skills
- Interview practice prompts with a personal answer workspace
- Job application tracker with status and date management (saved in the current browser)
- Password visibility control, registration password confirmation and a direct sign-in entry point
- Protected API routes and request rate limits
- Responsive interface for desktop and mobile

## Technology

| Layer | Stack |
| --- | --- |
| Frontend | React 18, Vite, Lucide |
| Backend | Node.js 22, Express |
| Database | Neon PostgreSQL |
| Authentication | JWT, bcryptjs |
| AI | OpenAI API |
| Hosting | Vercel (frontend), Render (API) |

## Repository structure

- `frontend/` — React application and Vite configuration
- `backend/` — Express API, authentication, database access and SQL migrations
- `render.yaml` — Render service blueprint

## Run locally

### Requirements

- Node.js 22
- npm
- A PostgreSQL database (Neon works)
- An OpenAI API key for AI roadmap generation

### 1. Configure the backend

```bash
cd backend
npm install
cp .env.example .env
```

Set these values in `backend/.env`:

- `DATABASE_URL` — PostgreSQL connection string
- `JWT_ACCESS_SECRET` — long, random secret used to sign access tokens
- `CLIENT_URL` — frontend origin, usually `http://localhost:5173`
- `OPENAI_API_KEY` — required only for AI roadmap generation
- `OPENAI_MODEL` — defaults to `gpt-4.1-mini`

Run the SQL migration files in `backend/migrations/` against the selected database, in numeric order. Keep the database URL and API key private; never commit your real `.env` file.

Start the API:

```bash
npm run dev
```

The API runs at `http://localhost:5000`. Check `http://localhost:5000/api/health` and `http://localhost:5000/api/health/db`.

### 2. Configure the frontend

Open a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_URL=http://localhost:5000/api` in `frontend/.env`. Vite serves the app at `http://localhost:5173`.

## Deployment configuration

### Vercel

- Root directory: `frontend`
- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL=https://careercoach-api-y5py.onrender.com/api`

### Render

- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/api/health`

Configure `DATABASE_URL`, `CLIENT_URL`, `JWT_ACCESS_SECRET` and `OPENAI_API_KEY` in the Render service environment. Set `CLIENT_URL` to the deployed frontend origin. Render's proxy trust is configured in the Express app for correct client IP handling by rate limits.

## Security notes

- Never commit `.env` files, database URLs, JWT secrets or provider API keys.
- Use a unique, high-entropy `JWT_ACCESS_SECRET` in production.
- Keep the frontend API URL public; keep the OpenAI key and database credentials server-side only.
- Use HTTPS for deployed frontend and API traffic.
