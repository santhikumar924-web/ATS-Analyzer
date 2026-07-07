const axios = require("axios");
const store = require("../store");

const AI_ENGINE_URL = process.env.AI_ENGINE_URL || "http://localhost:8000";

exports.analyze = async (req, res) => {
  try {
    const { resumeId, jobDescription, jobTitle } = req.body;
    if (!resumeId) return res.status(400).json({ message: "resumeId is required" });

    const resume = store.get(resumeId);
    if (!resume) return res.status(404).json({ message: "Resume not found or session expired" });
    if (!resume.resumeText) return res.status(422).json({ message: "Resume text not extracted" });

    // Send to Groq LLM python engine
    const aiRes = await axios.post(`${AI_ENGINE_URL}/analyze`, {
      resume_text: resume.resumeText,
      job_description: jobDescription || "",
    });

    const data = aiRes.data;

    // Update the in-memory resume object
    resume.jobDescription = jobDescription || "";
    resume.jobTitle = jobTitle || "";
    resume.parsedData = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      education: data.education,
      experience: data.experience,
      projects: data.projects,
      certifications: data.certifications,
    };
    resume.skills = data.skills;
    resume.atsScore = data.ats_score;
    resume.skillMatchPercent = data.skill_match_percent;
    resume.matchedSkills = data.matched_skills;
    resume.missingSkills = data.missing_skills;
    resume.keywordAnalysis = data.keyword_analysis;
    resume.suggestions = data.suggestions;
    resume.scoreBreakdown = data.score_breakdown;
    resume.aiSummary = data.ai_summary || "";
    resume.status = "analyzed";

    // Save back to store
    store.set(resumeId, resume);

    res.json(resume);
  } catch (err) {
    console.error("Analysis error:", err.message);
    res.status(500).json({ message: "Analysis failed: " + err.message });
  }
};

exports.getResult = async (req, res) => {
  try {
    const resume = store.get(req.params.id);
    if (!resume) return res.status(404).json({ message: "Result not found or session expired" });
    if (resume.status !== "analyzed") return res.status(202).json({ message: "Analysis pending" });
    res.json(resume);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
