const { uploadInputFile } = require("../services/s3Service");
const { s3InputBucket } = require("../config/env");

const uploadCsv = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "CSV file is required" });
    }

    const originalName = req.file.originalname || "dataset.csv";
    const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const key = `inputs/${Date.now()}-${safeName}`;

    await uploadInputFile({
      key,
      body: req.file.buffer,
      contentType: req.file.mimetype || "text/csv",
    });

    res.status(201).json({ bucket: s3InputBucket, key });
  } catch (error) {
    next(error);
  }
};

module.exports = { uploadCsv };
