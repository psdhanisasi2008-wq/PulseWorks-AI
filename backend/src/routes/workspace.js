
import express from "express";
import Workspace from "../models/Workspace.js";
import requireAuth from "../middlewares/auth.js";

const router = express.Router();

// Get all workspaces of the logged-in user
router.get("/", requireAuth, (req, res) => {
    const userId = req.user.userId;

    Workspace.find({ members: userId })
        .populate("createdBy", "name email")
        .then((workspaces) => {
            res.status(200).json({
                workspaces
            });
        })
        .catch((error) => {
            console.log(error);
            res.status(500).json({
                message: "Failed to fetch workspaces"
            });
        });
});

// Create a workspace
router.post("/", requireAuth, (req, res) => {
    const workspaceName = req.body.name;
    const userId = req.user.userId;

    if (!workspaceName || !workspaceName.trim()) {
        return res.status(400).json({
            message: "Workspace name is required"
        });
    }

    Workspace.findOne({
        name: workspaceName.trim(),
        members: userId
    })
    .then((result) => {
        if (result) {
            return res.status(409).json({
                message: "Workspace already exists"
            });
        }

        return Workspace.create({
            name: workspaceName.trim(),
            members: [userId],
            createdBy: userId
        });
    })
    .then((result) => {
        if (!result) return;

        const io = req.app.get("io");

        io.in(`user:${userId}`).socketsJoin(
            `workspace:${result._id}`
        );

        res.status(201).json({
            message: "Workspace created successfully",
            workspace: result
        });
    })
    .catch((error) => {
        console.log(error);
        res.status(500).json({
            message: "Workspace creation failed"
        });
    });
});

export default router;
