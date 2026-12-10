
import { test, expect, describe } from "@jest/globals";
import sum from "./sum.js";

describe("Testing addition function", () => {

    test("1 + 2 = 3", () => {
        expect(sum(1, 2)).toBe(3);
    });

    test("0 + 1 = 1", () => {
        expect(sum(0, 1)).toBe(1);
    });

    test("1 + 0 = 1", () => {
        expect(sum(1, 0)).toBe(1);
    });

    test("5 + (-2) = 3", () => {
        expect(sum(5, -2)).toBe(3);
    });

    test("-5 + (-2) = -7", () => {
        expect(sum(-5, -2)).toBe(-7);
    });

    test("-5 + 2 = -3", () => {
        expect(sum(-5, 2)).toBe(-3);
    });

});
