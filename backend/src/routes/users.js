import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

const router = express.Router();

// GET all users
router.get("/", (req, res) => {
  User.find()
    .select("-passwordHash")
    .then((users) => {
      res.status(200).json(users);
    })
    .catch((error) => {
      res.status(500).json({ message: error.message });
    });
});

// POST create a user
router.post("/", (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      message: "Name, email, and password are required",
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      message: "Password must be at least 8 characters",
    });
  }

  const normalizedEmail = email.toLowerCase().trim();

  User.findOne({ email: normalizedEmail })
    .then((existingUser) => {
      if (existingUser) {
        return res.status(409).json({
          message: "Email already exists",
        });
      }

      return bcrypt.hash(password, 10).then((passwordHash) => {
        const newUser = new User({
          name,
          email: normalizedEmail,
          passwordHash,
          role: role || "User",
        });

        return newUser.save();
      });
    })
    .then((user) => {
      if (!user) return;

      res.status(201).json({
        message: "User created",
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    })
    .catch((error) => {
      res.status(500).json({ message: error.message });
    });
});

// PUT update a user
router.put("/:id", (req, res) => {
  const { name, email, password, role } = req.body;
  const updates = {};

  if (name) updates.name = name;
  if (email) updates.email = email.toLowerCase().trim();
  if (role) updates.role = role;

  let passwordPromise = Promise.resolve();

  if (password) {
    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
      });
    }

    passwordPromise = bcrypt.hash(password, 10).then((passwordHash) => {
      updates.passwordHash = passwordHash;
    });
  }

  passwordPromise
    .then(() =>
      User.findByIdAndUpdate(req.params.id, updates, {
        new: true,
        runValidators: true,
      }).select("-passwordHash")
    )
    .then((user) => {
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.status(200).json({
        message: "User updated",
        user,
      });
    })
    .catch((error) => {
      res.status(500).json({ message: error.message });
    });
});

// DELETE a user
router.delete("/:id", (req, res) => {
  User.findByIdAndDelete(req.params.id)
    .then((user) => {
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.status(200).json({ message: "User deleted" });
    })
    .catch((error) => {
      res.status(500).json({ message: error.message });
    });
});

export default router;