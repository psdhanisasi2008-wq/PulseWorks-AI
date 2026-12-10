
import "dotenv/config";

import requireAuth from "../../middlewares/auth.js";
import jwt from "jsonwebtoken";

import {
    test,
    expect,
    describe,
    beforeEach,
    jest
} from "@jest/globals";

describe("Testing Authentication requirement middleware", () => {

    let req;
    let res;
    let next;

    beforeEach(() => {
        req = {
            headers: {}
        };

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        next = jest.fn();
    });

    test("Auth header is missing", () => {

        requireAuth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
            message: "Login required"
        });
        expect(next).not.toHaveBeenCalled();

    });

    test("Token format is incorrect", () => {

        req.headers.authorization = "InvalidToken abc123";

        requireAuth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
            message: "Login required"
        });
        expect(next).not.toHaveBeenCalled();

    });

    test("Token does not contain Bearer prefix", () => {

        req.headers.authorization = "abc123";

        requireAuth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();

    });

    test("Auth token is valid", () => {

        const token = jwt.sign(
            { userId: "123456789" },
            process.env.JWT_SECRET
        );

        req.headers.authorization = `Bearer ${token}`;

        requireAuth(req, res, next);

        expect(next).toHaveBeenCalled();
        expect(req.user.userId).toBe("123456789");

    });

    test("Auth token is invalid", () => {

        req.headers.authorization = "Bearer invalidtoken123";

        requireAuth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
            message: "Invalid or expired token"
        });
        expect(next).not.toHaveBeenCalled();

    });

});
