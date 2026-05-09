const express = require("express");
const {
  listAnalytics,
  listCheapest,
  listHighest,
  listAverages,
} = require("../controllers/analyticsController");

const router = express.Router();

router.get("/", listAnalytics);
router.get("/cheapest", listCheapest);
router.get("/highest", listHighest);
router.get("/averages", listAverages);

module.exports = router;
