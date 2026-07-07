import re


HIGH_DEMAND_SKILLS = {
    "AWS", "Docker", "Kubernetes", "Spring Boot", "React", "Node.js",
    "Python", "Machine Learning", "TypeScript", "PostgreSQL", "Redis",
    "GraphQL", "Terraform", "CI/CD",
}

SKILL_CERTIFICATIONS = {
    "AWS": "AWS Certified Cloud Practitioner or Solutions Architect",
    "Azure": "Microsoft Azure Fundamentals (AZ-900)",
    "GCP": "Google Cloud Associate Cloud Engineer",
    "Docker": "Docker Certified Associate",
    "Kubernetes": "Certified Kubernetes Administrator (CKA)",
    "Python": "Python Institute PCEP or PCAP",
    "Java": "Oracle Certified Professional Java SE",
    "Machine Learning": "Google ML Crash Course or Coursera ML Specialization",
}


class RecommendationEngine:
    def generate(self, missing_skills: list, score_breakdown: dict, resume_text: str) -> list:
        suggestions = []

        for skill in missing_skills[:5]:
            priority = "high" if skill in HIGH_DEMAND_SKILLS else "medium"
            cert = SKILL_CERTIFICATIONS.get(skill, "")
            text = f"Add {skill} to your resume."
            if cert:
                text += f" Consider getting: {cert}."
            suggestions.append({"priority": priority, "text": text, "category": "skills"})

        if score_breakdown.get("experience", 100) < 70:
            suggestions.append({
                "priority": "high",
                "text": "Add measurable achievements to your experience section. Use numbers: 'Reduced API latency by 35%' scores far better than generic descriptions.",
                "category": "experience",
            })

        metrics_pattern = r"\d+%|\d+ years?|\$\d+|\d+x"
        if not re.search(metrics_pattern, resume_text, re.IGNORECASE):
            suggestions.append({
                "priority": "medium",
                "text": "Quantify your impact throughout. Metrics like response times, user counts, or cost savings make your resume stand out to both ATS and recruiters.",
                "category": "experience",
            })

        if score_breakdown.get("projects", 100) < 70:
            suggestions.append({
                "priority": "medium",
                "text": "Add more projects with full tech stack details. List every tool, library, and framework used — ATS systems scan project sections for keywords.",
                "category": "projects",
            })

        if score_breakdown.get("structure", 100) < 80:
            suggestions.append({
                "priority": "medium",
                "text": "Your resume is missing standard sections. Ensure you have: Contact Info, Education, Experience, Skills, and Projects.",
                "category": "structure",
            })

        if "certification" not in resume_text.lower() and "certified" not in resume_text.lower():
            suggestions.append({
                "priority": "low",
                "text": "Add a Certifications section. Even one relevant certificate (cloud, database, or language-specific) improves ATS structure score.",
                "category": "certifications",
            })

        if "github" not in resume_text.lower() and "linkedin" not in resume_text.lower():
            suggestions.append({
                "priority": "low",
                "text": "Include your GitHub and LinkedIn profile URLs. Many ATS systems flag resumes that are missing professional profile links.",
                "category": "contact",
            })

        return suggestions[:8]
