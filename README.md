# DevHire — AI-Powered Job Application Tracker

Track every application, analyze your fit with AI, and generate tailored cover letters — all in one place.

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 + TypeScript + Tailwind CSS |
| State | Redux Toolkit |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| AI | Anthropic Claude API |
| Auth | JWT |
| Charts | Recharts |
| Deploy | Vercel (client) + Railway (server) |

## Features

- **Job Tracker** — add, update, and filter applications by status (wishlist → applied → interview → offer → rejected)
- **AI Fit Analysis** — paste a job description and get a fit score (0–100), matched skills, skill gaps, and tips
- **AI Cover Letter Generator** — one click generates a tailored, professional cover letter per job
- **Dashboard** — visual stats: total applications, response rate, interviews, offers, weekly activity chart
- **Priority System** — mark jobs as low / medium / high priority

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or MongoDB Atlas)
- Anthropic API key

### Setup

```bash
# 1. Clone and install
git clone https://github.com/yourusername/devhire
cd devhire
npm run install:all

# 2. Configure server environment
cd server
cp .env.example .env
# Edit .env — add your MONGO_URI, JWT_SECRET, ANTHROPIC_API_KEY

# 3. Run development servers (in two terminals)
# Terminal 1:
cd server && node -r dotenv/config index.js

# Terminal 2:
cd client && npm run dev
```

App runs at `http://localhost:5173`

## Project Structure

```
devhire/
├── server/
│   ├── models/         # Mongoose schemas (User, Job)
│   ├── routes/         # Express routes (auth, jobs, ai)
│   ├── middleware/     # JWT auth, error handler
│   └── index.js        # Entry point
└── client/
    └── src/
        ├── pages/      # AuthPage, Dashboard, JobsPage, JobDetail, NewJob, Settings
        ├── components/ # AppLayout, ProtectedRoute
        ├── store/      # Redux slices (auth, jobs)
        ├── api/        # Axios client
        └── hooks/      # Typed Redux hooks
```

## Deployment

**Client → Vercel**
```bash
cd client && npm run build
# Deploy dist/ to Vercel
```

**Server → Railway**
- Add environment variables in Railway dashboard
- Connect GitHub repo, Railway auto-deploys on push

## Author

Shubhi Pathak — [shubhip012@gmail.com](mailto:shubhip012@gmail.com)
