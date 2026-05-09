const path = require("path");
const fs = require("fs");
const { promises: fsp } = require("fs");
const { spawn } = require("child_process");
const { pipeline } = require("stream/promises");
const { GetObjectCommand, PutObjectCommand } = require("@aws-sdk/client-s3");
const { s3Client } = require("../config/aws");
const {
  s3InputBucket,
  s3OutputBucket,
  localWorkDir,
  pythonBin,
} = require("../config/env");

const jobsRoot = path.resolve(__dirname, "..", "..", "..", "jobs");
const mapperPath = path.join(jobsRoot, "mapper.py");
const reducerPath = path.join(jobsRoot, "reducer.py");

const localJobs = new Map();

const ensureDir = async (dirPath) => {
  await fsp.mkdir(dirPath, { recursive: true });
};

const downloadFromS3 = async (bucket, key, filePath) => {
  const command = new GetObjectCommand({ Bucket: bucket, Key: key });
  const response = await s3Client.send(command);
  await pipeline(response.Body, fs.createWriteStream(filePath));
};

const uploadToS3 = async (bucket, key, body) => {
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: body,
    ContentType: "text/plain",
  });
  await s3Client.send(command);
};

const runProcess = async ({ command, args, input }) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["pipe", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", reject);

    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(stderr || `Process exited with code ${code}`));
        return;
      }
      resolve(stdout);
    });

    if (input) {
      child.stdin.write(input);
    }
    child.stdin.end();
  });

const sortMapperOutput = (output) => {
  const lines = output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  lines.sort((a, b) => {
    const keyA = a.split("\t", 1)[0];
    const keyB = b.split("\t", 1)[0];
    return keyA.localeCompare(keyB);
  });

  return lines.join("\n") + "\n";
};

const runLocalJob = async ({ inputKey, outputPrefix }) => {
  const stepId = `local-${Date.now()}`;
  localJobs.set(stepId, { status: "RUNNING" });

  try {
    const workDir = path.resolve(process.cwd(), localWorkDir);
    await ensureDir(workDir);

    const inputFile = path.join(workDir, `input-${Date.now()}.csv`);
    await downloadFromS3(s3InputBucket, inputKey, inputFile);

    const inputData = await fsp.readFile(inputFile, "utf-8");
    const mapperOutput = await runProcess({
      command: pythonBin,
      args: [mapperPath],
      input: inputData,
    });

    const sortedOutput = sortMapperOutput(mapperOutput);
    const reducerOutput = await runProcess({
      command: pythonBin,
      args: [reducerPath],
      input: sortedOutput,
    });

    const outputKey = `${outputPrefix}/part-00000`;
    await uploadToS3(s3OutputBucket, outputKey, reducerOutput);

    localJobs.set(stepId, { status: "COMPLETED" });

    return { stepId, outputPrefix, status: "COMPLETED" };
  } catch (error) {
    localJobs.set(stepId, { status: "FAILED", error: error.message });
    throw error;
  }
};

const getLocalStatus = (stepId) =>
  localJobs.get(stepId) || { status: "UNKNOWN" };

module.exports = { runLocalJob, getLocalStatus };
