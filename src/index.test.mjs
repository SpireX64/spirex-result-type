import { describe, test, expect, vi } from "vitest";
import { Result } from "./index";

describe("Result Type", () => {
    describe("Void results", () => {
        test("Create success result", () => {
            // Act ------------
            var result = Result.ok();

            // Arrange --------
            expect(result).instanceOf(Result);
            expect(result.ok).is.true;
            expect(result.fail).is.false;
            expect(result.error).is.null;
        });

        test("Create failure result", () => {
            // Arrange --------
            var error = new Error("Expected Error");

            // Act ------------
            var result = Result.fail(error);

            // Arrange --------
            expect(result).instanceOf(Result);
            expect(result.ok).is.false;
            expect(result.fail).is.true;
            expect(result.error).toBe(error);
        });
    });
});
