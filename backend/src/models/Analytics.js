const mongoose = require("mongoose");

const AnalyticsSchema = new mongoose.Schema(
  {
    productName: { type: String, required: true },
    datasetKey: { type: String, required: true, default: "default" },
    minPrice: { type: Number, required: true },
    maxPrice: { type: Number, required: true },
    avgPrice: { type: Number, required: true },
    minStore: { type: String },
    maxStore: { type: String },
    sourceJobId: { type: String },
    inputKey: { type: String },
  },
  { timestamps: true },
);

AnalyticsSchema.index({ productName: 1, datasetKey: 1 }, { unique: true });

module.exports = mongoose.model("Analytics", AnalyticsSchema);
