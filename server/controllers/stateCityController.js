const StateCity = require("../models/StateCity");

exports.create = async (req, res) => {
  try {
    const stateCity = await StateCity.create(req.body);

    res.status(201).json(stateCity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAll = async (req, res) => {
  try {
    const stateCities = await StateCity.find();

    res.json(stateCities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const stateCity = await StateCity.findById(req.params.id);

    if (!stateCity) {
      return res.status(404).json({
        message: "State not found",
      });
    }

    res.json(stateCity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const stateCity = await StateCity.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(stateCity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.remove = async (req, res) => {
  try {
    await StateCity.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "State deleted",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};