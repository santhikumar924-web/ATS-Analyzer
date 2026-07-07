import React from "react";
import { Link } from "react-router-dom";

const features = [
  { icon: "🤖", title: "AI Summary", desc: "Get a professional, natural language summary of your resume's strengths and weaknesses." },
  { icon: "🎯", title: "ATS score", desc: "Weighted score across skills, experience, projects, and resume structure." },
  { icon: "🔍", title: "Skill matching", desc: "See matched vs missing skills compared to any job description." },
  { icon: "🔑", title: "Keyword analysis", desc: "Frequency chart of keywords in your resume vs the job posting." },
  { icon: "💡", title: "Smart suggestions", desc: "Ranked, actionable improvements specific to the role you want." },
  { icon: "🧠", title: "LLM-powered", desc: "Powered by Groq and Llama 3 for intelligent semantic analysis, far beyond simple keyword matching." },
];

export default function Home() {
  return (
    <main>
      <section className="hero">
        <div className="badge">✨ AI-powered ATS optimization</div>
        <h1>Get your resume past <span className="highlight">every ATS filter</span></h1>
        <p className="hero-sub">Upload your resume, paste the job description, and get an instant ATS score, skill gap analysis, and personalized improvement suggestions — powered by Groq LLM.</p>
        <div className="hero-btns">
          <Link to="/upload" className="btn btn-primary btn-lg">
            🚀 Analyze my resume free
          </Link>
        </div>
      </section>

      <section className="stats-bar">
        {[["Free", "No login required"], ["128K", "Token context window"], ["LLM", "Semantic understanding"], ["<5s", "Analysis time"]].map(([n, l]) => (
          <div key={l} className="stat-item"><div className="stat-num">{n}</div><div className="stat-label">{l}</div></div>
        ))}
      </section>

      <section className="section features-section">
        <p className="section-label">What we analyze</p>
        <h2 className="section-title">Everything an ATS looks at</h2>
        <div className="features-grid">
          {features.map((f) => (
             <div key={f.title} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section steps-section">
        <p className="section-label">How it works</p>
        <h2 className="section-title">From upload to interview in 3 steps</h2>
        <div className="steps">
          {[
            ["Upload your resume", "Drop in your PDF. Our NLP engine extracts your skills, education, experience, and projects automatically."],
            ["Paste the job description", "Copy the job posting. We extract required skills and keywords to match against your resume."],
            ["Get your ATS report", "Receive your score, matched/missing skills, keyword analysis, and ranked improvements in seconds."],
          ].map(([title, desc], i) => (
            <div key={title} className="step">
              <div className="step-num">{i + 1}</div>
              <div><h3>{title}</h3><p>{desc}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="section cta-section">
        <h2>Ready to land more interviews?</h2>
        <p>100% free to use. No sign-up required.</p>
        <Link to="/upload" className="btn btn-primary btn-lg">
          Start analyzing now
        </Link>
      </section>

      <footer className="footer">© 2025 ResumeAI · Built with React, Node.js & Groq LLM</footer>
    </main>
  );
}
