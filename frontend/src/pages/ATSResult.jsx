import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { resumeAPI } from "../services/api";
import SkillChart from "../components/SkillChart";
import toast from "react-hot-toast";

const priorityColor = { high: "#791F1F", medium: "#633806", low: "#27500A" };
const priorityBg = { high: "#FCEBEB", medium: "#FAEEDA", low: "#EAF3DE" };
const priorityIcon = { high: "🔴", medium: "🟡", low: "🟢" };

function ScoreRing({ score }) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 80 ? "#27500A" : score >= 60 ? "#BA7517" : "#A32D2D";
  return (
    <div className="score-ring">
      <svg width="130" height="130" viewBox="0 0 130 130">
        <circle cx="65" cy="65" r={r} fill="none" stroke="#EEEDFE" strokeWidth="10" />
        <circle cx="65" cy="65" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" transform="rotate(-90 65 65)" />
      </svg>
      <div className="ring-label">
        <span className="ring-score" style={{ color }}>{score}%</span>
        <span className="ring-sub">ATS score</span>
      </div>
    </div>
  );
}

export default function ATSResult() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    resumeAPI.getOne(id)
      .then((res) => setData(res.data))
      .catch(() => toast.error("Failed to load results"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="center-spinner"><div className="spinner" /></div>;
  if (!data) return <div className="page-container"><p>Result not found.</p></div>;

  const { scoreBreakdown, matchedSkills, missingSkills, suggestions, keywordAnalysis, parsedData, skills, jobTitle, skillMatchPercent, aiSummary } = data;

  return (
    <div className="page-container">
      <div className="results-header">
        <div>
          <h1>ATS analysis results</h1>
          {jobTitle && <p className="page-sub">{jobTitle}</p>}
        </div>
        <Link to="/upload" className="btn btn-outline">Analyze another</Link>
      </div>

      {aiSummary && (
        <div className="card ai-summary-card">
          <h3 className="card-title">🤖 AI Summary</h3>
          <p className="ai-summary-text">{aiSummary}</p>
        </div>
      )}

      <div className="results-top">
        <div className="card score-card">
          <ScoreRing score={data.atsScore} />
          <div className="score-breakdown">
            {[
              ["Skill match", scoreBreakdown?.skill_match],
              ["Experience", scoreBreakdown?.experience],
              ["Projects", scoreBreakdown?.projects],
              ["Structure", scoreBreakdown?.structure],
            ].map(([label, val]) => (
              <div key={label} className="breakdown-row">
                <span className="breakdown-label">{label}</span>
                <div className="breakdown-bar"><div className="breakdown-fill" style={{ width: `${val}%` }} /></div>
                <span className="breakdown-val">{val}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card parsed-card">
          <h3 className="card-title">📋 Extracted info</h3>
          <table className="info-table">
            <tbody>
              {parsedData?.name && <tr><td>Name</td><td>{parsedData.name}</td></tr>}
              {parsedData?.email && <tr><td>Email</td><td>{parsedData.email}</td></tr>}
              {parsedData?.phone && <tr><td>Phone</td><td>{parsedData.phone}</td></tr>}
              <tr><td>Skills found</td><td>{skills?.length || 0}</td></tr>
              <tr><td>Skill match</td><td>{skillMatchPercent}%</td></tr>
              <tr><td>Education entries</td><td>{parsedData?.education?.length || 0}</td></tr>
              <tr><td>Experience entries</td><td>{parsedData?.experience?.length || 0}</td></tr>
              <tr><td>Projects</td><td>{parsedData?.projects?.length || 0}</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="skills-row">
        <div className="card">
          <h3 className="card-title">✅ Matched skills ({matchedSkills?.length || 0})</h3>
          <div className="pills">
            {matchedSkills?.length > 0
              ? matchedSkills.map((s) => <span key={s} className="pill pill-green">{s}</span>)
              : <p className="empty-msg">No matched skills found. Add a job description for better results.</p>}
          </div>
        </div>
        <div className="card">
          <h3 className="card-title">❌ Missing skills ({missingSkills?.length || 0})</h3>
          <div className="pills">
            {missingSkills?.length > 0
              ? missingSkills.map((s) => <span key={s} className="pill pill-red">{s}</span>)
              : <p className="empty-msg">No missing skills — great match!</p>}
          </div>
        </div>
      </div>

      {Object.keys(keywordAnalysis || {}).length > 0 && (
        <div className="card">
          <h3 className="card-title">📊 Keyword frequency</h3>
          <SkillChart keywordAnalysis={keywordAnalysis} />
        </div>
      )}

      <div className="card">
        <h3 className="card-title">💡 Improvement suggestions</h3>
        {suggestions?.length > 0 ? (
          <div className="suggestions">
            {suggestions.map((s, i) => (
              <div key={i} className="suggestion" style={{ borderLeftColor: priorityColor[s.priority] }}>
                <span className="sug-badge" style={{ color: priorityColor[s.priority], background: priorityBg[s.priority] }}>
                  {priorityIcon[s.priority]} {s.priority}
                </span>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        ) : <p className="empty-msg">Your resume looks great! No major suggestions.</p>}
      </div>

      {parsedData?.experience?.length > 0 && (
        <div className="card">
          <h3 className="card-title">💼 Extracted experience</h3>
          <ul className="extracted-list">{parsedData.experience.map((e, i) => <li key={i}>{e}</li>)}</ul>
        </div>
      )}

      {parsedData?.projects?.length > 0 && (
        <div className="card">
          <h3 className="card-title">🚀 Extracted projects</h3>
          <ul className="extracted-list">{parsedData.projects.map((p, i) => <li key={i}>{p}</li>)}</ul>
        </div>
      )}

      <div className="results-footer">
        <Link to="/upload" className="btn btn-primary btn-lg">🔄 Analyze another resume</Link>
      </div>
    </div>
  );
}
