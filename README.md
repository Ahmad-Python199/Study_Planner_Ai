# StudyAI Planner

StudyAI Planner is a modern, production-style, AI-powered study management platform. Students can catalog subjects, exam deadlines, and daily availability to generate optimized study schedules. The application automatically generates MCQ assessments, reviews weak topics, facilitates chatbot-based revision explanations, and coordinates spaced repetition reviews.

---

## Architecture Overview

The system is architected as a decoupled client-server application:

```
frontend/                # React (Vite) Single Page Application
 ├── src/
 │   ├── components/      # Shared visual UI elements
 │   ├── pages/           # Landing, Dashboard, Planners, Chat, Quizzes, Progress
 │   ├── layouts/         # Responsive navigation shell (Sidebar/Header)
 │   ├── services/        # Axios API Client mapping backend endpoints
 │   ├── context/         # AuthContext handling JWT login state
 │   └── App.jsx          # Route controller and guards
 └── tailwind.config.js   # Tailored theme color settings

backend/                 # Python (FastAPI) REST API Server
 └── app/
     ├── main.py          # FastAPI application & CORS setup
     ├── config.py        # Settings loader validating Pydantic models
     ├── database/        # SQLite local connection configurations
     ├── models/          # SQLAlchemy Database Schemas
     ├── schemas/         # Pydantic Input/Output Validations
     ├── routes/          # REST Endpoint blueprints (auth, progress, AI, CRUDs)
     ├── services/        # Cryptography and Spaced Repetition logic
     └── ai/              # AI Manager routing Gemini & OpenRouter API calls
```

---

## Features

1. **JWT User Session Desk**: Sign up, log in, encrypt passwords, and authenticate protected routers.
2. **Interactive Student Dashboard**: Visual streak tallies, study logs, today's targets, weekly progress trackers, and live AI advice cards.
3. **Curriculum Course Manager**: Add, edit, and delete subjects with target exam dates, tags, and progress slider logs.
4. **AI Timetable Generator**: Generates custom weekly timetables, prioritizes key topics, and maps revision milestones. Click **Apply Plan** to automatically seed tasks into your schedule.
5. **Spaced Repetition Coordinator**: Generates 14-day study workflows: Day 1 (Learn), Day 3 (Review), Day 7 (Review), Day 14 (Final Review).
6. **Weak Chapter Diagnostic Logs**: Analyzes task logs and quiz history scores to isolate areas that need review.
7. **Interactive Quiz Generator**: Dynamically formulate 5 MCQ questions on any topic. Includes instant grading and explanations.
8. **AI Assistant Explanations Chat**: Ask formulas, summarize notes, or chat directly with the AI helper.

---

## Tech Stack

*   **Frontend**: React.js (Vite), Tailwind CSS, React Router, Axios, Lucide Icons, Recharts.
*   **Backend**: Python, FastAPI, SQLAlchemy ORM, Pydantic settings.
*   **Database**: SQLite (Development) / PostgreSQL compatible database.

---

## Setup & Running Locally

### 1. Prerequisites
Ensure you have **Python 3.9+** and **Node.js 18+** installed.

### 2. Run Backend API Server
1.  Navigate to the `backend/` folder:
    ```bash
    cd backend
    ```
2.  Create and activate a virtual environment:
    ```bash
    # On Windows:
    python -m venv venv
    .\venv\Scripts\activate

    # On macOS/Linux:
    python3 -m venv venv
    source venv/bin/activate
    ```
3.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
4.  Configure Environment:
    Copy `.env.example` to `.env` and configure your API Keys:
    ```bash
    cp .env.example .env
    ```
    Set your keys inside `.env`:
    *   `GEMINI_API_KEY`: Google Gemini Key.
    *   `OPENROUTER_API_KEY`: OpenRouter API Key.
    *   `AI_PROVIDER`: `"gemini"` or `"openrouter"`.
5.  Start the server:
    ```bash
    uvicorn backend.app.main:app --reload
    ```
    The API docs will be available at: [http://localhost:8000/docs](http://localhost:8000/docs)

### 3. Run Frontend Web Client
1.  Navigate to the `frontend/` folder:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start development server:
    ```bash
    npm run dev
    ```
4.  Open [http://localhost:5173](http://localhost:5173) in your web browser.

---

## Security

*   Passwords are encrypted using **Bcrypt** hashing algorithms.
*   Authentications verify stateless **JWT Tokens** signed with your custom `JWT_SECRET`.
*   Input validations are parsed and cleaned using **Pydantic** structures.
