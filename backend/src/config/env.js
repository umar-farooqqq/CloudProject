const dotenv = require("dotenv");

dotenv.config();

const runMode = process.env.RUN_MODE || "emr";

const required = [
  "MONGODB_URI",
  "AWS_REGION",
  "S3_INPUT_BUCKET",
  "S3_OUTPUT_BUCKET",
];

if (runMode !== "local") {
  required.push("EMR_CLUSTER_ID");
}

const missing = required.filter((key) => !process.env[key]);

if (missing.length > 0) {
  throw new Error(`Missing env vars: ${missing.join(", ")}`);
}

const port = Number(process.env.PORT) || 4000;

module.exports = {
  runMode,
  port,
  mongodbUri: process.env.MONGODB_URI,
  awsRegion: process.env.AWS_REGION,
  s3InputBucket: process.env.S3_INPUT_BUCKET,
  s3OutputBucket: process.env.S3_OUTPUT_BUCKET,
  s3ScriptsBucket: process.env.S3_SCRIPTS_BUCKET || process.env.S3_INPUT_BUCKET,
  s3MapperKey: process.env.S3_MAPPER_KEY || "jobs/mapper.py",
  s3ReducerKey: process.env.S3_REDUCER_KEY || "jobs/reducer.py",
  emrClusterId: process.env.EMR_CLUSTER_ID,
  localWorkDir: process.env.LOCAL_WORK_DIR || "tmp",
  pythonBin: process.env.PYTHON_BIN || "python",
  lambdaTriggerToken: process.env.LAMBDA_TRIGGER_TOKEN || "",
};
