import re
from collections import Counter

SKILLS_DB = [
    # Languages
    "Python", "Java", "JavaScript", "TypeScript", "C", "C++", "C#", "Go", "Rust",
    "Ruby", "PHP", "Swift", "Kotlin", "Scala", "R", "MATLAB", "Perl", "Shell",
    "Bash", "PowerShell",
    # Web Frontend
    "HTML", "CSS", "React", "Angular", "Vue", "Next.js", "Nuxt.js", "Tailwind CSS",
    "Bootstrap", "SASS", "Redux", "jQuery", "Webpack", "Vite",
    # Web Backend
    "Node.js", "Express", "Django", "Flask", "FastAPI", "Spring Boot", "Spring",
    "Laravel", "Ruby on Rails", "ASP.NET", "NestJS",
    # Databases
    "MongoDB", "MySQL", "PostgreSQL", "SQLite", "Redis", "Cassandra", "DynamoDB",
    "Oracle", "MariaDB", "Elasticsearch", "Firebase",
    # Cloud & DevOps
    "AWS", "Azure", "GCP", "Google Cloud", "Docker", "Kubernetes", "Terraform",
    "Ansible", "Jenkins", "GitHub Actions", "CI/CD", "Linux", "Nginx",
    # Data & AI/ML
    "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "Keras",
    "scikit-learn", "Pandas", "NumPy", "Matplotlib", "Seaborn", "NLP",
    "Computer Vision", "OpenCV", "Hugging Face", "LangChain",
    # Tools
    "Git", "GitHub", "GitLab", "Bitbucket", "Jira", "Confluence", "Figma",
    "Postman", "VS Code", "IntelliJ", "Eclipse",
    # Other
    "REST API", "GraphQL", "gRPC", "Microservices", "Agile", "Scrum",
    "SQL", "NoSQL", "Hadoop", "Spark", "Kafka",
]

SKILLS_LOWER = {s.lower(): s for s in SKILLS_DB}


class SkillExtractor:
    def extract_skills(self, text: str) -> list:
        if not text:
            return []
        found = set()
        text_lower = text.lower()
        for skill_lower, skill_original in SKILLS_LOWER.items():
            pattern = r"\b" + re.escape(skill_lower) + r"\b"
            if re.search(pattern, text_lower):
                found.add(skill_original)
        return sorted(list(found))

    def keyword_frequency(self, resume_text: str, jd_text: str) -> dict:
        if not jd_text:
            return {}
        jd_skills = self.extract_skills(jd_text)
        result = {}
        for skill in jd_skills:
            pattern = r"\b" + re.escape(skill.lower()) + r"\b"
            resume_count = len(re.findall(pattern, resume_text.lower()))
            jd_count = len(re.findall(pattern, jd_text.lower()))
            result[skill] = {"resume": resume_count, "jd": jd_count}
        return result
