const express = require("express");
const multer = require("multer");
const { uploadCsv } = require("../controllers/uploadsController");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const isCsv =
      file.mimetype === "text/csv" || file.originalname.endsWith(".csv");
    cb(isCsv ? null : new Error("Only CSV files are allowed"), isCsv);
  },
});

router.post("/", upload.single("file"), uploadCsv);

module.exports = router;
