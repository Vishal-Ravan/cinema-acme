const mongoose = require("mongoose");

const rateSchema = new mongoose.Schema(
  {
    acme: {
      standard: Number,
      highCapacity: Number,
      lowerCapacity: Number,
    },
    vendor: {
      standard: Number,
      highCapacity: Number,
      lowerCapacity: Number,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Rate", rateSchema);