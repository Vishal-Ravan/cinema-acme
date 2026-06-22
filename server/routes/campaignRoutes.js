const express = require("express");

const router = express.Router();

const auth = require(
  "../middleware/authMiddleware"
);

const authorize = require(
  "../middleware/roleMiddleware"
);

const {
  createCampaign,
  getCampaigns,
  updateCampaign,
  deleteCampaign
} = require(
  "../controllers/campaignController"
);

router.post(
  "/",
  auth,
  authorize("admin", "tl", "operation"),
  createCampaign
);

router.get(
  "/",
  auth,
  getCampaigns
);

router.put(
  "/:id",
  auth,
  authorize("admin", "tl", "operation"),
  updateCampaign
);

router.delete(
  "/:id",
  auth,
  authorize("admin"),
  deleteCampaign
);

module.exports = router;
