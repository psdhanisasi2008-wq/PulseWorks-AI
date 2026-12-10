
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET;

// SIGNUP API
router.post("/signup", (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      message: "Name, email and password are required."
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      message: "Password must be at least 8 characters."
    });
  }

  User.findOne({ email: email.toLowerCase().trim() })
    .then((existingUser) => {
      if (existingUser) {
        return res.status(409).json({
          message: "Email already registered."
        });
      }

      return bcrypt.hash(password, 10).then((passwordHash) => {
        return User.create({
          name,
          email: email.toLowerCase().trim(),
          passwordHash
        });
      });
    })
    .then((user) => {
      if (!user) return;

      res.status(201).json({
        message: "Registration successful.",
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    })
    .catch((error) => {
      res.status(500).json({
        message: error.message
      });
    });
});

// LOGIN API
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password are required."
    });
  }

  User.findOne({ email: email.toLowerCase().trim() })
    .select("+passwordHash")
    .then((user) => {
      if (!user) {
        return res.status(401).json({
          message: "Invalid email or password."
        });
      }

      return bcrypt.compare(password, user.passwordHash)
        .then((isMatch) => {
          if (!isMatch) {
            return res.status(401).json({
              message: "Invalid email or password."
            });
          }

          const token = jwt.sign(
            {
              userId: user._id,
              email: user.email,
              role: user.role
            },
            JWT_SECRET,
            { expiresIn: "1d" }
          );

          res.status(200).json({
            message: "Login successful.",
            token,
            user: {
              _id: user._id,
              name: user.name,
              email: user.email,
              role: user.role
            }
          });
        });
    })
    .catch((error) => {
      res.status(500).json({
        message: error.message
      });
    });
});

export default router;
