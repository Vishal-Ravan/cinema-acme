const mongoose = require("mongoose");

const stateCitySchema = new mongoose.Schema(
  {
    state: {
      type: String,
      required: true,
    },
    cities: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model("StateCity", stateCitySchema);