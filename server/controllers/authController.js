const User = require("../models/User");
const bcrypt = require("bcryptjs");

const generateToken = require(
  "../utils/generateToken"
);

exports.register = async (
  req,
  res
) => {
  try {
    const {
      name,
      email,
      password,
      role
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required"
      });
    }

    const userExists =
      await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({
        message: "User already exists"
      });
    }

    const hashedPassword =
      await bcrypt.hash(password, 10);

    const normalizedRole =
      role === "ops" ? "operation" : role;

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: normalizedRole
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(
        user._id,
        user.role
      )
    });
  } catch (error) {
    res.status(500).json(error);
  }
};

exports.login = async (
  req,
  res
) => {
  try {
    const { email, password } = req.body;

    const user =
      await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    const isMatch =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid password"
      });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(
        user._id,
        user.role
      )
    });
  } catch (error) {
    res.status(500).json(error);
  }
};
