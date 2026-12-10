
import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import request from "supertest";

import {
    describe,
    test,
    expect,
    beforeAll,
    afterAll
} from "@jest/globals";

import taskRouter from "../routes/tasks.js";
import requireAuth from "../middlewares/auth.js";

const app = express();

app.use(express.json());
app.use("/api/tasks", requireAuth, taskRouter);

const owner = new mongoose.Types.ObjectId().toString();

const token = jwt.sign(
    {
        userId: owner,
        role: "Member"
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
);


beforeAll(() => {
    return mongoose.connect(
        process.env.MONGO_URL || "mongodb://127.0.0.1:27017/Pulse-Ai"
    );
}, 15000);


afterAll(() => {
    return mongoose.disconnect();
}, 15000);

describe("Test task based API calls/paths", () => {

    test("Need to create a new task without error", () => {
        return request(app)
            .post("/api/tasks/")
            .set("Authorization", `Bearer ${token}`)
            .send({
                title: "Task 1 from the test API"
            })
            .then((response) => {
                expect(response.statusCode).toBe(201);
                expect(response.body.title).toBe("Task 1 from the test API");
                expect(response.body.userId).toBe(owner);
            });
    }, 15000);

    test("Should throw an error when task title is missing", () => {
        return request(app)
            .post("/api/tasks/")
            .set("Authorization", `Bearer ${token}`)
            .send({
                description: "Testing without title"
            })
            .then((response) => {
                expect(response.statusCode).toBe(400);
                expect(response.body.message).toBe("Task title is required.");
            });
    }, 15000);

});
