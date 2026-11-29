# CareerCoach API Documentation

Base URL:
- Production: `https://careercoach-api-y5py.onrender.com`
- Local: `http://localhost:5000`

All request and response bodies use JSON. Send `Content-Type: application/json` for POST and PUT requests. Protected endpoints require the JWT returned by registration or login:

```http
Authorization: Bearer <token>
```

## Endpoints

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/health` | No | API health and timestamp |
| GET | `/api/health/db` | No | Database connectivity check |
| POST | `/api/auth/register` | No | Create a student account |
| POST | `/api/auth/login` | No | Authenticate and receive JWT |
| GET | `/api/users/me` | Yes | Get current account and profile |
| PUT | `/api/users/profile` | Yes | Update student profile |
| GET | `/api/roadmaps/latest` | Yes | Get latest saved roadmap |
| POST | `/api/roadmaps/generate` | Yes | Generate and save AI roadmap |
| GET | `/api/student-data` | Yes | Get saved student workspace data |
| PUT | `/api/student-data` | Yes | Merge and save workspace data |
| POST | `/api/assistant/chat` | Yes | Send messages to the AI assistant |
| POST | `/api/assistant/evaluate` | Yes | Evaluate resume, interview, project, skill gap or career plan |

## Authentication

### Register
`POST /api/auth/register`

```json
{
  "name": "Demo Student",
  "email": "student@example.com",
  "password": "ChangeMe123!",
  "userType": "student"
}
```

Password must contain 8–72 characters. `userType` must be `student`. Successful response: HTTP 201 with `token` and `user`.

### Login
`POST /api/auth/login`

```json
{
  "email": "student@example.com",
  "password": "ChangeMe123!"
}
```

Successful response contains a JWT valid for 2 hours and the user profile summary.

## Student profile

### Get current user
`GET /api/users/me`

Returns the authenticated account and profile fields, including education, skills, projects, career goal, target role, skill levels, interests and portfolio links.

### Update profile
`PUT /api/users/profile`

Example body:

```json
{
  "headline": "Computer Science student",
  "education": [{"degree": "B.Tech Computer Science", "institution": "University", "graduationYear": "2029"}],
  "skills": ["Python", "SQL"],
  "experience": [],
  "projects": ["CareerCoach"],
  "currentPosition": "Student",
  "yearsExperience": 0,
  "careerGoal": "Prepare for data roles",
  "targetRole": "Data Analyst",
  "softSkills": ["Communication"],
  "skillLevels": {"Python": "Beginner"},
  "targetCompanies": [],
  "preferredLocations": [],
  "careerInterests": ["Data Science"],
  "githubUrl": "",
  "linkedinUrl": ""
}
```

Profile links, when provided, must use HTTPS. The endpoint validates years of experience from 0 to 60.

## Roadmaps

- `GET /api/roadmaps/latest`: returns the latest saved roadmap or `null`.
- `POST /api/roadmaps/generate`: reads the authenticated student's profile, requests a structured roadmap from OpenAI and stores it. The profile must contain a target role, career goal and at least one skill. The route is limited to 5 generation requests per hour.

AI roadmap generation requires a valid `OPENAI_API_KEY`, available API credits, a working database and a configured model. The ChatGPT subscription does not include API credits.

## Student workspace data

### Get data
`GET /api/student-data`

Returns `data` and `updatedAt`.

### Save data
`PUT /api/student-data`

```json
{
  "data": {
    "goals": [],
    "savedResources": [],
    "notes": []
  }
}
```

The endpoint accepts a JSON object up to 250 KB. New top-level keys are merged into the stored JSONB object.

## AI assistant

### Chat
`POST /api/assistant/chat`

```json
{
  "messages": [
    {"role": "user", "content": "Help me plan my next week of learning Python and SQL."}
  ]
}
```

Only `user` and `assistant` message roles are accepted. The latest 12 messages are considered; each message is limited to 3,000 characters. Rate limit: 25 requests per hour.

### Evaluate
`POST /api/assistant/evaluate`

```json
{
  "task": "resume",
  "input": "Paste resume text here."
}
```

Supported task values: `resume`, `interview`, `project`, `skill_gap`, `career_plan`. Input is limited to 12,000 characters. Rate limit: 25 requests per hour.

Both AI endpoints require a valid OpenAI API key and available API credits.

## Common status codes

| Code | Meaning |
|---:|---|
| 200 | Request completed |
| 201 | Resource created |
| 400 | Invalid or missing input |
| 401 | Missing or invalid authentication token |
| 403 | Request origin is not allowed |
| 404 | Resource or route not found |
| 409 | Account email already exists |
| 413 | Workspace payload is too large |
| 502 | Upstream AI service failed |
| 503 | Database, authentication or AI configuration unavailable |
| 500 | Unexpected server error |

## Postman

Import `postman/CareerCoach.postman_collection.json` into Postman. The collection includes health checks, authentication, student profile, roadmap, workspace data and AI endpoints. Set the `baseUrl` collection variable to switch between production and local environments. Register or login to automatically populate the `token` variable.
