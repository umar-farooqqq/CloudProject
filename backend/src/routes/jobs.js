const express = require("express");
const {
  createJob,
  getJobStatus,
  ingestJob,
  triggerFromLambda,
} = require("../controllers/jobsController");

const router = express.Router();

router.post("/", createJob);
router.post("/trigger", triggerFromLambda);
router.get("/:stepId", getJobStatus);
router.post("/:stepId/ingest", ingestJob);

module.exports = router;
