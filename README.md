# AI Resume Analyzer

A 100% free, stateless, and login-free AI-powered resume analyzer. Get an instant ATS score, skill matching, keyword analysis, and intelligent improvement suggestions powered by the **Groq LLM** (Llama 3).

## Tech Stack
- **Frontend**: React, Chart.js, react-dropzone → Vercel
- **Backend**: Node.js, Express (Stateless, In-Memory temporary storage) → Render
- **AI Engine**: Python, FastAPI, Groq LLM API, pdfplumber → Render

---

## Project Structure
```
AI-Resume-Analyzer/
├── frontend/          React app
├── backend/           Node.js API (Stateless)
└── ai-engine/         Python Groq LLM engine
```

---

## Local Development Setup

### 1. AI Engine (Python)

```bash
cd ai-engine
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file in the `ai-engine` folder and add your Groq API key:
```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile
```

Run the engine:
```bash
uvicorn main:app --reload --port 8000
```
Test: http://localhost:8000/health

### 2. Backend (Node.js)

```bash
cd backend
npm install
npm run dev
```
*(No `.env` file is required for the backend by default, it will use port 5000 and look for the AI Engine at `http://localhost:8000`)*

Test: http://localhost:5000/health

### 3. Frontend (React)

```bash
cd frontend
npm install
npm start
```
*(No `.env` file is required for the frontend by default, it will point to `http://localhost:5000/api`)*

Opens: http://localhost:3000

---

## Production Deployment

### Deploy AI Engine to Render
1. Push this repo to GitHub
2. New Web Service on Render → connect repo
3. Root directory: `ai-engine`
4. Runtime: Python 3
5. Build command: `pip install -r requirements.txt`
6. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
7. Environment variables:
   - `GROQ_API_KEY=your_key`
8. Copy the deployed URL (e.g. `https://resumeai-engine.onrender.com`)

### Deploy Backend to Render
1. New Web Service → same repo
2. Root directory: `backend`
3. Runtime: Node
4. Build command: `npm install`
5. Start command: `node server.js`
6. Environment variables:
   ```
   CLIENT_URL=https://your-frontend.vercel.app
   AI_ENGINE_URL=https://resumeai-engine.onrender.com
   PORT=5000
   ```
7. Copy the deployed URL

### Deploy Frontend to Vercel
1. Go to https://vercel.com → New Project → import GitHub repo
2. Root directory: `frontend`
3. Framework: Create React App
4. Environment variable:
   ```
   REACT_APP_API_URL=https://your-backend.onrender.com/api
   ```
5. Deploy

---

## API Reference

### Resume
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/resume/upload | Upload PDF (multipart) - returns temporary UUID |
| GET | /api/resume/:id | Get temporarily stored parsed text |

### ATS
| Method | Route | Body | Description |
|--------|-------|------|-------------|
| POST | /api/ats/analyze | resumeId, jobDescription, jobTitle | Run full Groq LLM analysis |
| GET | /api/ats/result/:id | — | Get analysis result |

### AI Engine (internal)
| Method | Route | Description |
|--------|-------|-------------|
| POST | /parse-pdf | Upload PDF → extract raw text with pdfplumber |
| POST | /analyze | resume_text + job_description → full LLM analysis |

---

## Architecture Note
This application is completely **stateless**. When a user uploads a resume, the backend temporarily stores the parsed text in server memory using a generated UUID. Once analyzed, the results are stored in memory and returned to the frontend. If the backend server restarts, all temporary analysis sessions are cleared. This eliminates the need for user accounts, databases, or privacy concerns regarding long-term resume storage.
