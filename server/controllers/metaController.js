const Client = require("../models/Client");
const Vendor = require("../models/Vendor");
const Movie = require("../models/Movie");
const StateCity = require("../models/StateCity");
const Rate = require("../models/Rate");

exports.getMeta = async (req, res) => {
  try {
    const [
      clients,
      vendors,
      movies,
      stateCities,
      rates,
    ] = await Promise.all([
      Client.find(),
      Vendor.find(),
      Movie.find(),
      StateCity.find(),
      Rate.findOne(),
    ]);

    const statesAndCities = {};

    stateCities.forEach((item) => {
      statesAndCities[item.state] = item.cities;
    });

    res.json({
      clients,
      vendors,
      movies,
      statesAndCities,
      rates,
      roles: ["admin", "tl", "operation"],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch meta data",
      error: error.message,
    });
  }
};