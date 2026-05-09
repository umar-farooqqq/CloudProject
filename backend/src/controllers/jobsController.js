const { submitStreamingStep, describeStep } = require("../services/emrService");
const {
  runLocalJob,
  getLocalStatus,
} = require("../services/localMapReduceService");
const { ingestOutput } = require("../services/analyticsService");
const { runMode, lambdaTriggerToken } = require("../config/env");

const createJob = async (req, res, next) => {
  try {
    const { inputKey } = req.body || {};

    if (!inputKey) {
      return res.status(400).json({ error: "inputKey is required" });
    }

    const outputPrefix = `output/job-${Date.now()}`;

    if (runMode === "local") {
      const { stepId, status } = await runLocalJob({ inputKey, outputPrefix });
      return res.status(202).json({ stepId, outputPrefix, status });
    }

    const { stepId } = await submitStreamingStep({ inputKey, outputPrefix });

    res.status(202).json({ stepId, outputPrefix });
  } catch (error) {
    next(error);
  }
};

const getJobStatus = async (req, res, next) => {
  try {
    const { stepId } = req.params;

    if (runMode === "local") {
      const status = getLocalStatus(stepId);
      return res.json({ stepId, status: status.status, details: status });
    }

    const step = await describeStep(stepId);

    res.json({
      stepId,
      status: step?.Status?.State,
      details: step?.Status,
    });
  } catch (error) {
    next(error);
  }
};

const ingestJob = async (req, res, next) => {
  try {
    const { stepId } = req.params;
    const { outputPrefix, datasetKey, inputKey } = req.body || {};

    if (!outputPrefix) {
      return res.status(400).json({ error: "outputPrefix is required" });
    }

    const result = await ingestOutput({
      outputPrefix,
      sourceJobId: stepId,
      datasetKey,
      inputKey,
    });

    res.json({ ingested: result.inserted });
  } catch (error) {
    next(error);
  }
};

const extractInputKey = (payload) => {
  if (payload?.inputKey) {
    return payload.inputKey;
  }

  const record = payload?.Records?.[0];
  const key = record?.s3?.object?.key;
  if (!key) {
    return "";
  }

  return decodeURIComponent(key.replace(/\+/g, " "));
};

const triggerFromLambda = async (req, res, next) => {
  try {
    if (lambdaTriggerToken) {
      const token = req.headers["x-lambda-token"];
      if (token !== lambdaTriggerToken) {
        return res.status(401).json({ error: "Unauthorized" });
      }
    }

    const inputKey = extractInputKey(req.body);
    if (!inputKey) {
      return res.status(400).json({ error: "inputKey is required" });
    }

    const outputPrefix = `output/job-${Date.now()}`;
    const datasetKey = req.body?.datasetKey || "default";
    const shouldIngest = req.body?.ingest !== false;

    if (runMode === "local") {
      const { stepId, status } = await runLocalJob({ inputKey, outputPrefix });

      if (status === "COMPLETED" && shouldIngest) {
        await ingestOutput({
          outputPrefix,
          sourceJobId: stepId,
          datasetKey,
          inputKey,
        });
      }

      return res.status(202).json({ stepId, outputPrefix, status });
    }

    const { stepId } = await submitStreamingStep({ inputKey, outputPrefix });
    return res.status(202).json({ stepId, outputPrefix, status: "SUBMITTED" });
  } catch (error) {
    next(error);
  }
};

module.exports = { createJob, getJobStatus, ingestJob, triggerFromLambda };
