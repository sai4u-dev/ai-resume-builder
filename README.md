# ResumeAI

ResumeAI is a React-based resume builder that helps users create, edit, and export a clean resume from the browser. It includes live preview, template switching, ATS-style scoring, job-description keyword matching, and optional AI text enhancement through a serverless API.

## Features

- Resume editor with sections for personal details, experience, education, projects, and skills
- Live resume preview with template and accent color selection
- Drag-and-reorder resume sections in the preview
- ATS-style score and keyword match checks (client-side heuristics)
- Optional AI rewrite/keyword suggestions via `/api/enhance` (Groq)
- PDF export using the browser print dialog
- Local draft autosave in `localStorage`
- In-app documentation page at `/docs`
- Serverless API routes for auth and resume CRUD (MongoDB + JWT)

## Tech Stack

- **Frontend:** React 19, Vite 7, React Router, Tailwind CSS 4
- **Icons/UI:** Lucide React
- **Testing:** Vitest, React Testing Library, Cypress
- **Code quality:** ESLint, Prettier
- **API (optional):** Vercel-style serverless functions, MongoDB, JWT, bcrypt
- **AI (optional):** Groq via Vercel AI SDK
- **Activity logging:** MongoDB `activityLogs` collection (auth, resume, AI, and page events)

## Project Structure

```text
.
├── api/                  # Serverless API endpoints (auth, resumes, enhance)
├── server/               # Shared server helpers (auth, db, validation)
├── src/
│   ├── components/       # Shared UI components
│   ├── config/           # Client environment config
│   ├── lib/              # API client
│   ├── pages/            # Route pages (Home, Dashboard, Editor, Docs)
│   ├── test/             # Test setup/helpers
│   └── utils/            # Pure utilities (storage, scoring, templates)
├── cypress/              # Cypress E2E tests
├── docs/                 # (reserved for project docs assets)
└── .github/              # CI workflow and GitHub templates
```

## Getting Started

### Prerequisites

- Node.js 20+ (recommended)
- npm 10+

### Install

```bash
npm install
```

### Configure environment

```bash
cp .env.example .env
```

Update `.env` with your values. The editor works locally without backend services; API/AI features need the relevant variables.

### Run locally

```bash
npm run dev
```

Open `http://localhost:5173`.

## Environment Variables

| Variable         | Required            | Description                                                                          |
| ---------------- | ------------------- | ------------------------------------------------------------------------------------ |
| `VITE_API_BASE`  | No                  | Base URL for API requests. Leave empty when frontend and API are on the same origin. |
| `GROQ_API_KEY`   | For AI              | Groq API key used by `/api/enhance`.                                                 |
| `GROQ_MODEL`     | No                  | Groq model name (default: `llama-3.3-70b-versatile`).                                |
| `MONGODB_URI`    | For auth/resume API | MongoDB connection string.                                                           |
| `MONGODB_DB`     | No                  | MongoDB database name (default: `resumeai`).                                         |
| `JWT_SECRET`     | For auth/resume API | JWT signing secret (minimum 32 characters).                                          |
| `JWT_EXPIRES_IN` | No                  | JWT expiry (default: `7d`).                                                          |
| `CORS_ORIGIN`    | No                  | Allowed CORS origin for API routes.                                                  |

## Scripts

| Command                 | Description                          |
| ----------------------- | ------------------------------------ |
| `npm run dev`           | Start Vite dev server                |
| `npm run build`         | Create production build              |
| `npm run preview`       | Preview production build locally     |
| `npm run lint`          | Run ESLint                           |
| `npm run lint:fix`      | Run ESLint with auto-fixes           |
| `npm run format`        | Format files with Prettier           |
| `npm run format:check`  | Check formatting                     |
| `npm run test`          | Run Vitest tests                     |
| `npm run test:watch`    | Run Vitest in watch mode             |
| `npm run test:coverage` | Run tests with coverage report       |
| `npm run cy:open`       | Open Cypress UI                      |
| `npm run cy:run`        | Run Cypress E2E tests headlessly     |
| `npm run test:e2e`      | Start preview server and run Cypress |

## Testing

### Unit / integration tests (Vitest + React Testing Library)

```bash
npm run test
```

Current tests cover:

- storage utilities
- ATS/job-match scoring utilities
- template utilities
- API client behavior (mocked fetch)
- NavBar and error fallback rendering
- Home and Docs page rendering
- Resume editor basic interactions (render, edit, template tab)

### End-to-end tests (Cypress)

Start a preview server in one terminal:

```bash
npm run build
npm run preview
```

Then run Cypress in another terminal:

```bash
npm run cy:run
```

Or use the combined command:

```bash
npm run test:e2e
```

## Activity Logging (MongoDB)

When MongoDB/JWT are configured and a user is authenticated, the API stores activity logs in the `activityLogs` collection.

Logged events include:

- Auth: register/login success/failure, profile fetch
- Resume: list/view/create/update/delete
- AI: enhance requests and failures
- Client: page views and editor actions (export, template change, AI actions) via `/api/activity`

Each log record includes action, type, timestamp, user id (when available), request metadata (IP/user-agent/path), and small details payload.

The included E2E spec covers core flows: home/docs navigation, editor editing, template switching, and PDF export action.

## Deployment

This project is compatible with Vercel.

- Build command: `npm run build`
- Output directory: `dist`
- API routes: `api/` (Vercel serverless functions)
- SPA rewrite: configured in `vercel.json`

For other static hosts, deploy the `dist` folder and configure SPA fallback to `index.html`. If you host the API separately, set `VITE_API_BASE`.

## Documentation

- In-app docs: `/docs`
- Contributing guide: [CONTRIBUTING.md](./CONTRIBUTING.md)
- Code of conduct: [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md)
- Security policy: [SECURITY.md](./SECURITY.md)

## Open Source

- License: [MIT](./LICENSE)
- Contributions are welcome. Please read the contributing guide before opening a PR.

## Notes

- The ATS score and job match are helpful heuristics, not a guarantee of recruiter or ATS outcomes.
- AI suggestions require a configured `GROQ_API_KEY` and may fail if the API is unavailable; the editor remains usable without AI.
- Resume drafts are stored locally in the browser unless you connect/use the backend save endpoints.
