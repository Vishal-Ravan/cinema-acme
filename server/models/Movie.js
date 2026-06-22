const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema(
  {
    title: String,
    genre: String,
    releaseDate: String,
    description: String,
    language: String,
    rating: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Movie", movieSchema);