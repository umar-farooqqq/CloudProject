const {
  PutObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
} = require("@aws-sdk/client-s3");
const { s3Client } = require("../config/aws");
const { s3InputBucket, s3OutputBucket } = require("../config/env");

const uploadInputFile = async ({ key, body, contentType }) => {
  const command = new PutObjectCommand({
    Bucket: s3InputBucket,
    Key: key,
    Body: body,
    ContentType: contentType,
  });

  await s3Client.send(command);
  return { bucket: s3InputBucket, key };
};

const streamToString = async (stream) => {
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf-8");
};

const getObjectText = async (bucket, key) => {
  const command = new GetObjectCommand({ Bucket: bucket, Key: key });
  const response = await s3Client.send(command);
  return streamToString(response.Body);
};

const listObjects = async (bucket, prefix) => {
  const objects = [];
  let continuationToken;

  do {
    const command = new ListObjectsV2Command({
      Bucket: bucket,
      Prefix: prefix,
      ContinuationToken: continuationToken,
    });
    const response = await s3Client.send(command);
    objects.push(...(response.Contents || []));
    continuationToken = response.IsTruncated
      ? response.NextContinuationToken
      : undefined;
  } while (continuationToken);

  return objects;
};

const listOutputParts = async (outputPrefix) => {
  const normalizedPrefix = outputPrefix.endsWith("/")
    ? outputPrefix
    : `${outputPrefix}/`;
  const objects = await listObjects(s3OutputBucket, normalizedPrefix);

  return objects
    .map((object) => object.Key)
    .filter((key) => key && key.includes("part-"));
};

module.exports = {
  uploadInputFile,
  getObjectText,
  listOutputParts,
};
