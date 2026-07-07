const express = require("express");
const router = express.Router();
const { analyze, getResult } = require("../controllers/atsController");

router.post("/analyze", analyze);
router.get("/result/:id", getResult);

module.exports = router;
