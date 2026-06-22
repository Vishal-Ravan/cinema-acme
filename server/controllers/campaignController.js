const Campaign = require(
  "../models/Campaign"
);

exports.createCampaign =
  async (req, res) => {
    try {
      const campaignName =
        req.body.campaignName || req.body.name;
      const clientName =
        req.body.clientName || req.body.client;

      if (!campaignName || !clientName) {
        return res.status(400).json({
          message: "Campaign name and client name are required"
        });
      }

      const campaign =
        await Campaign.create({
          ...req.body,
          campaignName,
          clientName,
          createdBy: req.user.id
        });

      res.status(201).json(campaign);
    } catch (error) {
      res.status(500).json(error);
    }
  };

exports.getCampaigns =
  async (req, res) => {
    try {
      const campaigns =
        await Campaign.find()
          .populate("createdBy")
          .populate("assignedTo");

      res.json(campaigns);
    } catch (error) {
      res.status(500).json(error);
    }
  };

exports.updateCampaign =
  async (req, res) => {
    try {
      const payload = {
        ...req.body
      };

      if (payload.name && !payload.campaignName) {
        payload.campaignName = payload.name;
      }

      if (payload.client && !payload.clientName) {
        payload.clientName = payload.client;
      }

      const campaign =
        await Campaign.findByIdAndUpdate(
          req.params.id,
          payload,
          { new: true }
        );

      if (!campaign) {
        return res.status(404).json({
          message: "Campaign not found"
        });
      }

      res.json(campaign);
    } catch (error) {
      res.status(500).json(error);
    }
  };

exports.deleteCampaign =
  async (req, res) => {
    try {
      const campaign =
        await Campaign.findByIdAndDelete(
        req.params.id
      );

      if (!campaign) {
        return res.status(404).json({
          message: "Campaign not found"
        });
      }

      res.json({
        message: "Deleted"
      });
    } catch (error) {
      res.status(500).json(error);
    }
  };
