const mongoose = require("mongoose");

const clientSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    brands: [String],
    approvedDiscounts: [Number],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Client", clientSchema);