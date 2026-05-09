const Analytics = require("../models/Analytics");

const getDatasetKey = (req) => req.query.datasetKey || "default";
const getLimit = (req) => Math.min(Number(req.query.limit) || 50, 500);

const listAnalytics = async (req, res, next) => {
  try {
    const datasetKey = getDatasetKey(req);
    const limit = getLimit(req);
    const items = await Analytics.find({ datasetKey })
      .sort({ productName: 1 })
      .limit(limit)
      .lean();

    res.json({ datasetKey, items });
  } catch (error) {
    next(error);
  }
};

const listCheapest = async (req, res, next) => {
  try {
    const datasetKey = getDatasetKey(req);
    const limit = getLimit(req);
    const items = await Analytics.find({ datasetKey })
      .sort({ minPrice: 1 })
      .limit(limit)
      .lean();

    res.json({ datasetKey, items });
  } catch (error) {
    next(error);
  }
};

const listHighest = async (req, res, next) => {
  try {
    const datasetKey = getDatasetKey(req);
    const limit = getLimit(req);
    const items = await Analytics.find({ datasetKey })
      .sort({ maxPrice: -1 })
      .limit(limit)
      .lean();

    res.json({ datasetKey, items });
  } catch (error) {
    next(error);
  }
};

const listAverages = async (req, res, next) => {
  try {
    const datasetKey = getDatasetKey(req);
    const limit = getLimit(req);
    const items = await Analytics.find({ datasetKey })
      .sort({ avgPrice: -1 })
      .limit(limit)
      .lean();

    res.json({ datasetKey, items });
  } catch (error) {
    next(error);
  }
};

module.exports = { listAnalytics, listCheapest, listHighest, listAverages };
