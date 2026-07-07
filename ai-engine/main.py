from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import uvicorn
from dotenv import load_dotenv

load_dotenv()

from parser import ResumeParser
from groq_analyzer import GroqAnalyzer

app = FastAPI(title="AI Resume Analyzer Engine", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

parser = ResumeParser()

# Initialize Groq analyzer — will raise if GROQ_API_KEY is missing
try:
    groq_analyzer = GroqAnalyzer()
    print("SUCCESS: Groq LLM analyzer initialized successfully")
except ValueError as e:
    print(f"WARNING: {e}")
    groq_analyzer = None


class AnalyzeRequest(BaseModel):
    resume_text: str
    job_description: Optional[str] = ""


class AnalyzeResponse(BaseModel):
    name: str
    email: str
    phone: str
    skills: list
    education: list
    experience: list
    projects: list
    certifications: list
    ats_score: int
    skill_match_percent: int
    matched_skills: list
    missing_skills: list
    keyword_analysis: dict
    suggestions: list
    score_breakdown: dict
    ai_summary: str


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "AI Resume Analyzer Engine",
        "version": "2.0.0",
        "llm": "groq" if groq_analyzer else "unavailable",
    }


@app.post("/parse-pdf")
async def parse_pdf(file: UploadFile = File(...)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    content = await file.read()
    text = parser.extract_text_from_bytes(content)
    if not text:
        raise HTTPException(status_code=422, detail="Could not extract text from PDF")
    return {"text": text, "filename": file.filename}


@app.post("/analyze", response_model=AnalyzeResponse)
def analyze(req: AnalyzeRequest):
    if not groq_analyzer:
        raise HTTPException(
            status_code=503,
            detail="Groq LLM is not configured. Set GROQ_API_KEY in environment.",
        )

    resume_text = req.resume_text
    jd_text = req.job_description or ""

    try:
        result = groq_analyzer.analyze(resume_text, jd_text)
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Analysis failed: {str(e)}"
        )

    return result


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
