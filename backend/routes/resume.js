const express = require("express");
const router = express.Router();
const { upload, uploadResume, getResume } = require("../controllers/resumeController");

router.post("/upload", upload, uploadResume);
router.get("/:id", getResume);

module.exports = router;
