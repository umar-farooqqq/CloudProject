const { S3Client } = require("@aws-sdk/client-s3");
const { EMRClient } = require("@aws-sdk/client-emr");
const { awsRegion } = require("./env");

const s3Client = new S3Client({ region: awsRegion });
const emrClient = new EMRClient({ region: awsRegion });

module.exports = { s3Client, emrClient };
