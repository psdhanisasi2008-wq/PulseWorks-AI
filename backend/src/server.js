
import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import morgan from "morgan";
import { createServer } from "http";
import { Server } from "socket.io";

import tasksRouter from "./routes/tasks.js";
import authRouter from "./routes/auth.js";
import usersRouter from "./routes/users.js";
import workspaceRouter from "./routes/workspace.js";
import aiRouter from "./routes/ai.js";

import requireAuth from "./middlewares/auth.js";
import socketAuth from "./socket/socketAuth.js";
import socketHandler from "./socket/socketHandler.js";
import logger from "./config/logger.js";

const app = express();
const server = createServer(app);

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Morgan HTTP request logging
app.use(
    morgan("combined", {
        stream: {
            write: (message) => logger.http(message.trim())
        }
    })
);

// Check environment variables
if (!process.env.MONGO_URL) {
    logger.error("MONGO_URL is missing from the .env file");
    process.exit(1);
}

if (!process.env.JWT_SECRET) {
    logger.error("JWT_SECRET is missing from the .env file");
    process.exit(1);
}

// Socket.IO configuration
const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"]
    }
});

app.set("io", io);

io.use(socketAuth);
socketHandler(io);

// Home route
app.get("/", (req, res) => {
    res.send("PulseWorks API is running");
});

// API routes
app.use("/api/auth", authRouter);
app.use("/api/tasks", requireAuth, tasksRouter);
app.use("/api/users", usersRouter);
app.use("/api/workspaces", workspaceRouter);
app.use("/api/ai", requireAuth, aiRouter);

// MongoDB connection
mongoose
    .connect(process.env.MONGO_URL)
    .then(() => {
        logger.info("MongoDB connected successfully");

        server.listen(PORT, () => {
            logger.info(`Server running at http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        logger.error("MongoDB connection failed", {
            message: error.message
        });

        process.exit(1);
    });
