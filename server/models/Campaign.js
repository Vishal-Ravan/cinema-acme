const mongoose = require("mongoose");

const campaignSchema = new mongoose.Schema(
  {
    campaignName: {
      type: String,
      required: true,
    },

    clientName: {
      type: String,
      required: true,
    },

    description: String,

    brand: String,

    startDate: String,

    endDate: String,

    creativeDuration: {
      type: Number,
      default: 10,
    },

    rateCardType: {
      type: String,
      default: "acme",
    },

    marketPlans: [
      {
        id: String,
        state: String,
        city: String,
        vendor: String,
        movie: String,
        audiType: String,
        rate: Number,
        discount: Number,
        finalCost: Number,
      },
    ],

    clientApprovalDetails: {
      clientName: String,
      approvedVia: String,
      timeOfApproval: String,
    },

    poDetails: {
      poNumber: String,
      dateGenerated: String,
      totalBudget: Number,
    },

    status: {
      type: String,
      default: "WIP",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    assignedTo: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    customFields: [
      {
        label: {
          type: String,
          required: true,
        },

        type: {
          type: String,
          required: true,
        },

        required: {
          type: Boolean,
          default: false,
        },

        options: [String],
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Campaign", campaignSchema);
