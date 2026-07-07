import React, { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import { resumeAPI, atsAPI } from "../services/api";
import toast from "react-hot-toast";

const STEPS = [
  "Uploading resume...",
  "Extracting text from PDF...",
  "Running NLP analysis...",
  "Matching skills...",
  "Calculating ATS score...",
  "Generating suggestions...",
  "Done!",
];

export default function UploadResume() {
  const [file, setFile] = useState(null);
  const [jd, setJd] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const navigate = useNavigate();

  const onDrop = useCallback((accepted) => {
    if (accepted[0]) setFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024,
    onDropRejected: () => toast.error("Only PDF files under 5MB are accepted"),
  });

  const stepForward = (interval) => {
    let i = 0;
    const t = setInterval(() => {
      i++;
      setStepIdx(i);
      if (i >= STEPS.length - 1) clearInterval(t);
    }, 700);
    return t;
  };

  const submit = async () => {
    if (!file) return toast.error("Please upload a PDF resume");
    setLoading(true);
    setStepIdx(0);
    const timer = stepForward();
    try {
      const form = new FormData();
      form.append("resume", file);
      const uploadRes = await resumeAPI.upload(form);
      const resumeId = uploadRes.data.resumeId;

      const analyzeRes = await atsAPI.analyze({ resumeId, jobDescription: jd, jobTitle });
      clearInterval(timer);
      setStepIdx(STEPS.length - 1);
      setTimeout(() => navigate(`/result/${analyzeRes.data._id}`), 500);
    } catch (err) {
      clearInterval(timer);
      toast.error(err.response?.data?.message || "Analysis failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="page-container narrow">
      <h1>Analyze your resume</h1>
      <p className="page-sub">Upload a PDF and optionally add a job description for a tailored ATS score.</p>

      <div className="card">
        <h3 className="card-title">📄 Resume</h3>
        {!file ? (
          <div {...getRootProps()} className={`drop-zone ${isDragActive ? "drag-active" : ""}`}>
            <input {...getInputProps()} />
            <div className="drop-icon">☁️</div>
            <p><strong>Click to upload</strong> or drag and drop</p>
            <p className="drop-sub">PDF only · Max 5 MB</p>
          </div>
        ) : (
          <div className="file-chosen">
            <span>📄 {file.name}</span>
            <button className="btn btn-ghost btn-sm" onClick={() => setFile(null)}>Remove</button>
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="card-title">💼 Job title <span className="optional">(optional)</span></h3>
        <input
          type="text"
          className="input"
          value={jobTitle}
          onChange={(e) => setJobTitle(e.target.value)}
          placeholder="e.g. Software Engineer at Google"
        />
      </div>

      <div className="card">
        <h3 className="card-title">📋 Job description <span className="optional">(optional but recommended)</span></h3>
        <textarea
          className="textarea"
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          placeholder={"Paste the job description here.\n\nExample:\nSoftware Engineer — Required: Java, Spring Boot, SQL, AWS, Git\n3+ years of experience..."}
          rows={7}
        />
      </div>

      {loading ? (
        <div className="analysis-progress">
          <div className="spinner large" />
          <p className="progress-label">{STEPS[stepIdx]}</p>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${(stepIdx / (STEPS.length - 1)) * 100}%` }} />
          </div>
        </div>
      ) : (
        <button className="btn btn-primary btn-full btn-lg" onClick={submit}>
          ✨ Analyze my resume
        </button>
      )}
    </div>
  );
}
