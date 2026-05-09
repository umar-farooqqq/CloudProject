const Analytics = require("../models/Analytics");
const { s3OutputBucket } = require("../config/env");
const { listOutputParts, getObjectText } = require("./s3Service");

const parseLine = (line) => {
  if (!line) {
    return null;
  }

  const [
    productName,
    minPriceRaw,
    maxPriceRaw,
    avgPriceRaw,
    minStore,
    maxStore,
  ] = line.split(",");

  if (!productName || !minPriceRaw || !maxPriceRaw || !avgPriceRaw) {
    return null;
  }

  const minPrice = Number(minPriceRaw);
  const maxPrice = Number(maxPriceRaw);
  const avgPrice = Number(avgPriceRaw);

  if ([minPrice, maxPrice, avgPrice].some((value) => Number.isNaN(value))) {
    return null;
  }

  return {
    productName: productName.trim(),
    minPrice,
    maxPrice,
    avgPrice,
    minStore: minStore ? minStore.trim() : undefined,
    maxStore: maxStore ? maxStore.trim() : undefined,
  };
};

const ingestOutput = async ({
  outputPrefix,
  sourceJobId,
  datasetKey,
  inputKey,
}) => {
  const partKeys = await listOutputParts(outputPrefix);

  if (!partKeys.length) {
    return { inserted: 0 };
  }

  const records = [];

  for (const key of partKeys) {
    const body = await getObjectText(s3OutputBucket, key);
    const lines = body.split(/\r?\n/);

    for (const line of lines) {
      const parsed = parseLine(line.trim());
      if (!parsed) {
        continue;
      }

      records.push({
        ...parsed,
        datasetKey: datasetKey || "default",
        sourceJobId,
        inputKey,
      });
    }
  }

  if (!records.length) {
    return { inserted: 0 };
  }

  const ops = records.map((record) => ({
    updateOne: {
      filter: {
        productName: record.productName,
        datasetKey: record.datasetKey,
      },
      update: { $set: record },
      upsert: true,
    },
  }));

  const result = await Analytics.bulkWrite(ops);

  return {
    inserted: result.upsertedCount + result.modifiedCount,
  };
};

module.exports = { ingestOutput };
