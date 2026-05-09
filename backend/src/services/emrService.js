const {
  AddJobFlowStepsCommand,
  DescribeStepCommand,
} = require("@aws-sdk/client-emr");
const { emrClient } = require("../config/aws");
const {
  emrClusterId,
  s3ScriptsBucket,
  s3MapperKey,
  s3ReducerKey,
  s3InputBucket,
  s3OutputBucket,
} = require("../config/env");

const buildS3Uri = (bucket, key) => `s3://${bucket}/${key}`;

const submitStreamingStep = async ({ inputKey, outputPrefix }) => {
  const stepName = `price-compare-${Date.now()}`;
  const inputS3Uri = buildS3Uri(s3InputBucket, inputKey);
  const outputS3Uri = buildS3Uri(s3OutputBucket, outputPrefix);
  const mapperS3Uri = buildS3Uri(s3ScriptsBucket, s3MapperKey);
  const reducerS3Uri = buildS3Uri(s3ScriptsBucket, s3ReducerKey);

  const command = new AddJobFlowStepsCommand({
    JobFlowId: emrClusterId,
    Steps: [
      {
        Name: stepName,
        ActionOnFailure: "CONTINUE",
        HadoopJarStep: {
          Jar: "command-runner.jar",
          Args: [
            "hadoop-streaming",
            "-files",
            `${mapperS3Uri},${reducerS3Uri}`,
            "-mapper",
            "mapper.py",
            "-reducer",
            "reducer.py",
            "-input",
            inputS3Uri,
            "-output",
            outputS3Uri,
          ],
        },
      },
    ],
  });

  const response = await emrClient.send(command);
  const stepId = response.StepIds?.[0];

  if (!stepId) {
    throw new Error("EMR did not return a step id");
  }

  return { stepId, stepName, outputPrefix };
};

const describeStep = async (stepId) => {
  const command = new DescribeStepCommand({
    ClusterId: emrClusterId,
    StepId: stepId,
  });
  const response = await emrClient.send(command);
  return response.Step;
};

module.exports = { submitStreamingStep, describeStep };
