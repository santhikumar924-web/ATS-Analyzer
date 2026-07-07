import os
import json
import re
from groq import Groq


SYSTEM_PROMPT = """You are an expert ATS (Applicant Tracking System) resume analyzer. 
You will receive a candidate's resume text and optionally a job description.
Analyze the resume thoroughly and return a JSON object with EXACTLY this structure:

{
  "name": "Candidate's full name (string)",
  "email": "Candidate's email address (string, empty string if not found)",
  "phone": "Candidate's phone number (string, empty string if not found)",
  "education": ["Array of education entries as strings, e.g. 'B.Tech in Computer Science, XYZ University, 2020-2024'"],
  "experience": ["Array of work experience entries as strings, e.g. 'Software Engineer at Google (2022-2024): Built microservices...'"],
  "projects": ["Array of project descriptions as strings, e.g. 'E-commerce Platform: Built with React, Node.js, MongoDB...'"],
  "certifications": ["Array of certifications as strings"],
  "skills": ["Array of ALL technical and relevant skills found in the resume"],
  "matched_skills": ["Array of skills from the resume that match the job description requirements"],
  "missing_skills": ["Array of skills required by the job description but NOT found in the resume"],
  "skill_match_percent": 75,
  "ats_score": 72,
  "score_breakdown": {
    "total": 72,
    "skill_match": 75,
    "experience": 80,
    "projects": 60,
    "structure": 70
  },
  "keyword_analysis": {
    "Python": {"resume": 5, "jd": 3},
    "React": {"resume": 0, "jd": 2}
  },
  "suggestions": [
    {"priority": "high", "text": "Specific actionable suggestion", "category": "skills"},
    {"priority": "medium", "text": "Another suggestion", "category": "experience"}
  ],
  "ai_summary": "A 3-5 sentence professional summary of the resume analysis, highlighting strengths, weaknesses, and overall fit for the target role."
}

SCORING RULES:
- ats_score = (skill_match * 0.40) + (experience * 0.20) + (projects * 0.20) + (structure * 0.20)
- skill_match (0-100): How well resume skills match the job description. If no JD provided, estimate based on skill breadth/depth for a general software role.
- experience (0-100): Quality and quantity of work experience. Look for metrics, impact statements, duration.
- projects (0-100): Number and quality of projects. Look for tech stack details, outcomes.
- structure (0-100): Resume formatting quality. Check for standard sections (Contact, Education, Experience, Skills, Projects), quantified achievements, professional links.
- Each score_breakdown value must be 0-100.
- ats_score must equal the weighted calculation above, rounded to nearest integer, capped at 100.

SUGGESTION RULES:
- priority must be one of: "high", "medium", "low"
- category must be one of: "skills", "experience", "projects", "structure", "certifications", "contact"
- Provide 3-8 specific, actionable suggestions
- If no job description provided, give general improvement suggestions

SKILL MATCHING RULES:
- Match skills semantically (e.g., "React.js" = "ReactJS" = "React")
- Include programming languages, frameworks, tools, databases, cloud services, methodologies
- If no job description is provided, set matched_skills = [], missing_skills = [], skill_match_percent = 0

KEYWORD ANALYSIS RULES:
- Only include keywords that appear in the job description
- Count occurrences in both resume and JD
- If no job description provided, return empty object {}

CRITICAL: Return ONLY valid JSON. No markdown, no code fences, no explanations outside the JSON."""


class GroqAnalyzer:
    def __init__(self):
        self.api_key = os.getenv("GROQ_API_KEY")
        self.model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

        if not self.api_key:
            raise ValueError(
                "GROQ_API_KEY environment variable is not set. "
                "Get your free API key at https://console.groq.com"
            )

        self.client = Groq(api_key=self.api_key)

    def analyze(self, resume_text: str, job_description: str = "") -> dict:
        """
        Send resume text (and optional JD) to Groq LLM for intelligent analysis.
        Returns a structured dict matching the AnalyzeResponse schema.
        """
        # Truncate very long texts to stay within token limits
        resume_text = resume_text[:12000]
        job_description = (job_description or "")[:4000]

        user_message = f"RESUME TEXT:\n{resume_text}"
        if job_description.strip():
            user_message += f"\n\n---\n\nJOB DESCRIPTION:\n{job_description}"
        else:
            user_message += (
                "\n\n---\n\nNo job description provided. "
                "Analyze the resume for a general software engineering role. "
                "Set matched_skills=[], missing_skills=[], skill_match_percent=0, "
                "and keyword_analysis={}."
            )

        # Call Groq API
        try:
            response = self._call_groq(user_message)
        except Exception as first_error:
            # One retry on failure
            try:
                response = self._call_groq(user_message)
            except Exception:
                raise RuntimeError(
                    f"Groq API call failed after retry: {first_error}"
                )

        # Parse and validate the response
        result = self._parse_response(response)
        return result

    def _call_groq(self, user_message: str) -> str:
        """Make the actual Groq API call."""
        chat_completion = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_message},
            ],
            temperature=0.3,
            max_completion_tokens=4096,
            response_format={"type": "json_object"},
        )
        return chat_completion.choices[0].message.content

    def _parse_response(self, raw_response: str) -> dict:
        """Parse and validate the LLM's JSON response."""
        # Strip markdown code fences if present
        cleaned = raw_response.strip()
        if cleaned.startswith("```"):
            cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
            cleaned = re.sub(r"\s*```$", "", cleaned)

        try:
            data = json.loads(cleaned)
        except json.JSONDecodeError as e:
            raise RuntimeError(f"Failed to parse Groq response as JSON: {e}")

        # Ensure all required fields exist with proper defaults
        defaults = {
            "name": "Unknown",
            "email": "",
            "phone": "",
            "education": [],
            "experience": [],
            "projects": [],
            "certifications": [],
            "skills": [],
            "matched_skills": [],
            "missing_skills": [],
            "skill_match_percent": 0,
            "ats_score": 0,
            "score_breakdown": {
                "total": 0,
                "skill_match": 0,
                "experience": 0,
                "projects": 0,
                "structure": 0,
            },
            "keyword_analysis": {},
            "suggestions": [],
            "ai_summary": "",
        }

        for key, default in defaults.items():
            if key not in data:
                data[key] = default

        # Ensure score values are integers capped at 100
        for score_key in ["ats_score", "skill_match_percent"]:
            data[score_key] = min(int(data.get(score_key, 0)), 100)

        if isinstance(data.get("score_breakdown"), dict):
            for k in ["total", "skill_match", "experience", "projects", "structure"]:
                data["score_breakdown"][k] = min(
                    int(data["score_breakdown"].get(k, 0)), 100
                )
            data["score_breakdown"]["total"] = data["ats_score"]

        # Validate suggestions format
        valid_priorities = {"high", "medium", "low"}
        validated_suggestions = []
        for s in data.get("suggestions", []):
            if isinstance(s, dict) and "text" in s:
                s["priority"] = s.get("priority", "medium")
                if s["priority"] not in valid_priorities:
                    s["priority"] = "medium"
                s["category"] = s.get("category", "general")
                validated_suggestions.append(s)
        data["suggestions"] = validated_suggestions[:8]

        # Ensure list fields are actually lists
        for list_key in [
            "education", "experience", "projects", "certifications",
            "skills", "matched_skills", "missing_skills",
        ]:
            if not isinstance(data.get(list_key), list):
                data[list_key] = []

        return data
