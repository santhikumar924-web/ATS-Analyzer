const multer = require("multer");
const axios = require("axios");
const FormData = require("form-data");
const crypto = require("crypto");
const store = require("../store");

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf")
      return cb(new Error("Only PDF files allowed"), false);
    cb(null, true);
  },
});

const AI_ENGINE_URL = process.env.AI_ENGINE_URL || "http://localhost:8000";

exports.upload = upload.single("resume");

exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const form = new FormData();
    form.append("file", req.file.buffer, {
      filename: req.file.originalname,
      contentType: "application/pdf",
    });

    // Extract text using Python AI engine (pdfplumber)
    const parseRes = await axios.post(`${AI_ENGINE_URL}/parse-pdf`, form, {
      headers: form.getHeaders(),
    });

    const resumeId = crypto.randomUUID();
    
    // Store temporarily in memory
    store.set(resumeId, {
      _id: resumeId,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      resumeText: parseRes.data.text,
      status: "pending",
    });

    res.status(201).json({ resumeId, message: "Resume uploaded and parsed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// getResume is called by ATSResult.jsx initially if it was polling, but now we just fetch results from atsController.
exports.getResume = async (req, res) => {
  try {
    const resume = store.get(req.params.id);
    if (!resume) return res.status(404).json({ message: "Resume not found or expired" });
    res.json(resume);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
