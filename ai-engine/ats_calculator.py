import re


class ATSCalculator:
    def calculate(self, skill_match_percent: int, experience: list, projects: list, resume_text: str) -> dict:
        skill_score = min(skill_match_percent, 100)

        exp_score = self._score_experience(experience, resume_text)
        project_score = self._score_projects(projects)
        structure_score = self._score_structure(resume_text)

        total = int(
            skill_score * 0.40
            + exp_score * 0.20
            + project_score * 0.20
            + structure_score * 0.20
        )

        return {
            "total": min(total, 100),
            "skill_match": skill_score,
            "experience": exp_score,
            "projects": project_score,
            "structure": structure_score,
        }

    def _score_experience(self, experience: list, text: str) -> int:
        score = 30
        if len(experience) > 0:
            score += 30
        if len(experience) >= 2:
            score += 20
        # Check for quantifiable metrics
        metrics_pattern = r"\d+%|\d+ years?|\$\d+|\d+x|\d+ (users?|customers?|clients?|projects?)"
        if re.search(metrics_pattern, text, re.IGNORECASE):
            score += 20
        return min(score, 100)

    def _score_projects(self, projects: list) -> int:
        score = 20
        if len(projects) >= 1:
            score += 30
        if len(projects) >= 3:
            score += 30
        if len(projects) >= 5:
            score += 20
        return min(score, 100)

    def _score_structure(self, text: str) -> int:
        score = 0
        sections = {
            "contact": ["email", "phone", "linkedin", "github"],
            "education": ["education", "university", "college", "degree", "b.tech", "b.e", "b.sc"],
            "experience": ["experience", "internship", "work history", "employment"],
            "skills": ["skills", "technical skills", "technologies"],
            "projects": ["project", "projects"],
        }
        text_lower = text.lower()
        for section, keywords in sections.items():
            if any(kw in text_lower for kw in keywords):
                score += 20
        return min(score, 100)
