<div align="center">

# CareerCoach

**A focused career development workspace for college students.**

Plan your career, strengthen your skills, prepare for placements, and keep your progress organised — all in one place.

[![Live App](https://img.shields.io/badge/Live%20App-Visit%20CareerCoach-245B45?style=for-the-badge)](https://careercoach-three.vercel.app)
[![Frontend](https://img.shields.io/badge/Frontend-Vercel-111111?style=flat-square&logo=vercel&logoColor=white)](https://careercoach-three.vercel.app)
[![Backend](https://img.shields.io/badge/Backend-Render-46E3B7?style=flat-square&logo=render&logoColor=111111)](https://careercoach-api-y5py.onrender.com)

</div>

---

## Overview

CareerCoach is a student-focused career development platform designed to bring academic planning, skill development, placement preparation, and career tracking into a single workspace.

Students can build a career profile, define a target role, work on skill gaps, organise projects and applications, and access AI-assisted guidance for their next steps.

## Features

| Area | What you can do |
| --- | --- |
| **Student Profile** | Maintain your education, skills, projects, career interests, target companies, and preferred locations. |
| **Career Roadmap** | Generate a personalised roadmap with milestones, skill gaps, practical tasks, and weekly habits. |
| **Skill Gap Finder** | Compare your current skills with the requirements of a target role or job description. |
| **Learning Hub** | Organise learning activities and track completed lessons. |
| **Placement Preparation** | Keep placement preparation activities in one workspace. |
| **Resume Tools** | Analyse a resume and build a student-focused resume. |
| **Interview Practice** | Practise interview questions and get structured feedback. |
| **Opportunity Board** | Keep track of relevant student opportunities. |
| **Application Tracker** | Record applications and follow their progress. |
| **Project Tracker & Portfolio** | Organise projects and present your work. |
| **Academic Tracker** | Keep academic activities and important dates organised. |
| **Coding Practice** | Maintain a record of coding practice. |
| **Goals & Weekly Reports** | Set career goals and review your progress. |
| **Career Analytics** | View activity and progress across your workspace. |
| **Student Support** | Use the AI Career Assistant, calendar, notifications, resource library, and settings. |

AI-powered features require a valid OpenAI API key and available API credits on the backend. The rest of the application can be explored independently of AI generation.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, JavaScript, CSS |
| **UI & Icons** | Lucide React |
| **Backend** | Node.js 22, Express.js |
| **Database** | PostgreSQL (Neon) |
| **Authentication** | JSON Web Tokens (JWT), bcryptjs |
| **AI Integration** | OpenAI API |
| **Frontend Deployment** | Vercel |
| **Backend Deployment** | Render |
| **Version Control** | Git & GitHub |

## Application Architecture

```mermaid
flowchart TD
    A[Student] --> B[CareerCoach Frontend]
    B --> C[React + Vite]
    C --> D[Express REST API]
    D --> E[JWT Authentication]
    D --> F[PostgreSQL Database]
    D --> G[OpenAI API]
    H[Vercel] --> C
    I[Render] --> D
    J[Neon] --> F
```

## Project Structure

```text
CareerCoach/
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── CareerToolkit.jsx
│   │   └── StudentWorkspace.jsx
│   ├── public/
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── routes/
│   ├── migrations/
│   ├── db/
│   ├── .env.example
│   ├── server.js
│   └── package.json
├── docs/
│   ├── API.md
│   └── DATABASE_SCHEMA.md
├── postman/
│   └── CareerCoach.postman_collection.json
├── render.yaml
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 22
- npm
- A PostgreSQL database
- An OpenAI API key with available API credits for AI-powered features

### 1. Clone the repository

```bash
git clone https://github.com/aradhana-bit/CareerCoach.git
cd CareerCoach
```

### 2. Set up the backend

```bash
cd backend
npm install
cp .env.example .env
```

Add your backend configuration to `backend/.env`:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
DATABASE_URL=your_postgresql_connection_string
JWT_ACCESS_SECRET=your_secure_access_secret
JWT_REFRESH_SECRET=your_secure_refresh_secret
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4.1-mini
```

Run the SQL migration files in `backend/migrations/` against your PostgreSQL database in their intended order.

Start the backend:

```bash
npm run dev
```

The API will be available at:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

### 3. Set up the frontend

Open a second terminal from the repository root:

```bash
cd frontend
npm install
cp .env.example .env
```

Set the API URL in `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local Vite URL shown in your terminal, usually:

```text
http://localhost:5173
```

## Deployment

### Frontend — Vercel

| Setting | Value |
| --- | --- |
| Project root | `frontend` |
| Framework | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment variable | `VITE_API_URL=https://careercoach-api-y5py.onrender.com/api` |

### Backend — Render

The repository includes a `render.yaml` Blueprint configuration.

| Setting | Value |
| --- | --- |
| Service | Web Service |
| Project root | `backend` |
| Runtime | Node |
| Build command | `npm install` |
| Start command | `npm start` |
| Health check | `/api/health` |
| Region | Singapore |
| Plan | Free |

Configure these environment variables in the Render service:

- `DATABASE_URL`
- `CLIENT_URL` — the deployed frontend origin
- `JWT_ACCESS_SECRET`
- `OPENAI_API_KEY`
- `OPENAI_MODEL` — optional; defaults to `gpt-4.1-mini`

Keep all credentials in the hosting provider's environment settings. Never put secrets in frontend variables.

## Live Links

| Resource | Link |
| --- | --- |
| **CareerCoach Application** | https://careercoach-three.vercel.app |
| **Backend API** | https://careercoach-api-y5py.onrender.com |
| **API Health Check** | https://careercoach-api-y5py.onrender.com/api/health |
| **GitHub Repository** | https://github.com/aradhana-bit/CareerCoach |

## Submission Deliverables

The repository includes the documentation and testing artefacts required for project submission.

| Deliverable | Included resource |
| --- | --- |
| **GitHub repository and README** | Setup instructions, environment variables, technology stack, architecture, and deployment configuration are documented in this README. |
| **API documentation** | [Complete API reference](docs/API.md) — endpoints, HTTP methods, authentication, request examples, validation and status codes. |
| **Postman API collection** | [CareerCoach Postman collection](postman/CareerCoach.postman_collection.json) — import the JSON file into Postman to test the API endpoints. |
| **Database schema / ER diagram** | [PostgreSQL schema and ER diagram](docs/DATABASE_SCHEMA.md) — tables, fields, keys, relationships and source migrations. |
| **Deployed frontend** | [Open CareerCoach](https://careercoach-three.vercel.app) |
| **Deployed backend** | [CareerCoach API](https://careercoach-api-y5py.onrender.com) · [Health check](https://careercoach-api-y5py.onrender.com/api/health) |

### Import and run the Postman collection

1. Download or open `postman/CareerCoach.postman_collection.json` from this repository.
2. In Postman, select **Import** and choose the JSON collection file.
3. Keep `baseUrl` set to the production backend, or change it to `http://localhost:5000` for local testing.
4. Run **Register student** or **Login** first. The collection automatically stores the returned JWT in its `token` variable.
5. Run the protected requests. AI requests require a configured OpenAI API key with available API credits.

## Postman Collection Visuals

The following visuals are **illustrative UI mockups** showing how the CareerCoach requests are organised in Postman. They are not screenshots of live requests or verified response evidence. For assessed API testing evidence, import the collection above, execute each request in Postman, and capture the actual request and response panels.

![Illustrative Postman registration request mockup](docs/screenshots/postman-registration-mockup.svg)

The health-check visual was removed because it was not rendering reliably. The API endpoint remains documented in the Postman collection and API reference.

## Security

- Passwords are hashed with bcryptjs.
- Protected API routes use JWT authentication.
- API responses are served through the Express backend.
- Helmet is used for HTTP security headers.
- CORS is restricted to configured frontend origins.
- Rate limits protect sensitive and AI-powered endpoints.
- Database credentials, JWT secrets, and OpenAI API keys must remain server-side.
- Do not commit real `.env` files or expose API keys in the frontend.

---

<div align="center">

**CareerCoach**  
*Plan with clarity. Build with purpose. Move forward.*

</div>
