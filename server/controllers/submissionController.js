const Submission = require("../models/Submission");

exports.createSubmission = async (req, res) => {
  try {
    const { campaignId, responses } = req.body;

    if (!campaignId) {
      return res.status(400).json({
        message: "Campaign id is required"
      });
    }

    const submission = await Submission.create({
      campaignId,
      responses,
      submittedBy: req.user.id
    });

    res.status(201).json(submission);
  } catch (error) {
    res.status(500).json(error);
  }
};

exports.getSubmissions = async (req, res) => {
  try {
    const filter = {};

    if (req.query.campaignId) {
      filter.campaignId = req.query.campaignId;
    }

    const submissions = await Submission.find(filter)
      .populate("campaignId")
      .populate("submittedBy");

    res.json(submissions);
  } catch (error) {
    res.status(500).json(error);
  }
};
