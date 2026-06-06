import { describe, test, expect, vi } from "vitest";
import { Result } from "./index";

var catchError = (f) => {
    try {
        f();
    } catch (e) {
        return e;
    }
};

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

        test("Create failure result via message", () => {
            // Arrange ---------
            var reason = "Expected Error";

            // Act -------------
            var result = Result.fail(reason);

            // Assert ----------
            expect(result).toBeInstanceOf(Result);
            expect(result.ok).is.false;
            expect(result.fail).is.true;
            expect(result.error).toBeInstanceOf(Error);
            expect(result.error.message).eq(reason);
        });
    });

    describe("Types results", () => {
        test("Create result with type", () => {
            // Arrange --------
            var expectedValue = 42;

            // Act ------------
            var result = Result.ok(expectedValue);

            // Assert ---------
            expect(result).instanceOf(Result);
            expect(result.ok).is.true;
            expect(result.fail).is.false;
            expect(result.value).toBe(expectedValue);
            expect(result.safeValue).toBe(expectedValue);
            expect(result.error).is.null;
        });

        test.each([null, undefined, NaN, "", 0, 0n])(
            "Create result with falsy value (%s)",
            (falsyValue) => {
                // Act ------------
                var result = Result.ok(falsyValue);

                // Assert ---------
                expect(result).toBeInstanceOf(Result);
                expect(result.ok).is.true;
                expect(result.fail).is.false;
                expect(result.value).toBe(falsyValue);
                expect(result.safeValue).toBe(falsyValue);
                expect(result.error).is.null;
            },
        );

        test("Get value from fail result", () => {
            // Arrange -----
            var resultError = new Error("Expected Error");
            var result = Result.fail(resultError);

            // Act ---------
            var error = catchError(() => result.value);

            // Assert ------
            expect(error).toBe(resultError);
            expect(result.ok).is.false;
            expect(result.fail).is.true;
        });

        test("Get safe value from fail result", () => {
            // Arrange -----
            var resultError = new Error("Expected Error");
            var result = Result.fail(resultError);

            // Act ---------
            var value = result.safeValue;

            // Assert ------
            expect(value).toBeUndefined();
            expect(result.ok).is.false;
            expect(result.fail).is.true;
        });

        test("Success delegate to result", () => {
            // Arrange -----
            var expectedValue = 42;
            var delegate = vi.fn(() => expectedValue);

            // Act ---------
            var result = Result.try(delegate);

            // Assert ------
            expect(result).toBeInstanceOf(Result);
            expect(result.ok).is.true;
            expect(result.value).toBe(expectedValue);
            expect(delegate).toHaveBeenCalledOnce();
        });

        test("Failure delegate to result", () => {
            // Arrange ------
            var error = new Error("Expected Error");
            var delegate = vi.fn(() => {
                throw error;
            });

            // Act ----------
            var result = Result.try(delegate);

            // Assert -------
            expect(result).toBeInstanceOf(Result);
            expect(result.fail).is.true;
            expect(result.error).toBe(error);
            expect(delegate).toHaveBeenCalledOnce();
        });
    });

    describe("Mappers", () => {
        test("Cast ok result to number", () => {
            // Arrange -----
            var result = Result.ok(42);

            // Act ---------
            var numValue = +result;

            // Assert ------
            expect(result.ok).is.true;
            expect(numValue).toBe(1);
        });

        test("Cast fail result to number", () => {
            // Arrange -----
            var result = Result.fail();

            // Act ---------
            var numValue = +result;

            // Assert ------
            expect(result.fail).is.true;
            expect(numValue).toBe(0);
        });

        test("Map success result", () => {
            // Arrange ------
            var initialValue = 10;
            var expectedValue = initialValue * 2;

            var mapper = vi.fn((v) => v * 2);
            var result = Result.ok(10);

            // Act ----------
            var mappedResult = result.map(mapper);
            var value = mappedResult.safeValue;

            // Assert -------
            expect(mappedResult).instanceOf(Result);
            expect(mappedResult).not.toBe(result);
            expect(mapper).toHaveBeenCalledExactlyOnceWith(initialValue);
            expect(value).toBe(expectedValue);
        });

        test("Map fail result", () => {
            // Arrange ----------
            var mapper = vi.fn();
            var result = Result.fail();

            // Act---------------
            var mappedResult = result.map(mapper);
            var value = mappedResult.safeValue;

            // Assert -----------
            expect(mappedResult).instanceOf(Result);
            expect(mappedResult).toBe(result);
            expect(value).toBeUndefined();
            expect(mapper).not.toHaveBeenCalled();
        });

        test("Default with success result", () => {
            // Arrange ------
            var expectedValue = 42;
            var result = Result.ok(expectedValue);

            // Act ----------
            var value = result.or(10);

            // Assert -------
            expect(result.ok).is.true;
            expect(value).toBe(expectedValue);
        });

        test("Default with fail result", () => {
            // Arrange ------
            var expectedValue = 42;
            var result = Result.fail();

            // Act ----------
            var value = result.or(expectedValue);

            // Assert -------
            expect(result.fail).is.true;
            expect(value).toBe(expectedValue);
        });

        test("Default resolver with success result", () => {
            // Arrange -----
            var expectedValue = "foobar";
            var result = Result.ok(expectedValue);
            var getDefault = vi.fn();

            // Act ---------
            var value = result.or(getDefault);

            // Assert ------
            expect(result.ok).is.true;
            expect(value).toBe(expectedValue);
            expect(getDefault).not.toHaveBeenCalled();
        });

        test("Default resolver with fail result", () => {
            // Arrange ------
            var expectedValue = 42;
            var result = Result.fail();
            var getDefault = vi.fn(() => expectedValue);

            // Act ----------
            var value = result.or(getDefault);

            // Assert -------
            expect(result.fail).is.true;
            expect(value).toBe(expectedValue);
            expect(getDefault).toHaveBeenCalledOnce();
        });
    });

    describe("Conditions", () => {
        test("Success action on success result", () => {
            // Arrange ------------
            var value = 42;
            var result = Result.ok(value);
            var doAction = vi.fn();

            // Act ----------------
            var chainRef = result.ifOk(doAction);

            // Assert -------------
            expect(chainRef).toBe(result);
            expect(result.ok).is.true;
            expect(doAction).toHaveBeenCalledExactlyOnceWith(value);
        });

        test("Success action on fail result", () => {
            // Arrange ------------
            var result = Result.fail();
            var onSuccess = vi.fn();

            // Act ----------------
            var chainRef = result.ifOk(onSuccess);

            // Assert -------------
            expect(chainRef).toBe(result);
            expect(result.ok).is.false;
            expect(onSuccess).not.toHaveBeenCalled();
        });

        test("Fail action on success result", () => {
            // Arrange ---------
            var result = Result.ok(42);
            var onError = vi.fn();

            // Act -------------
            var chainRef = result.ifFail(onError);

            // Assert ----------
            expect(chainRef).toBe(result);
            expect(result.ok).is.true;
            expect(onError).not.toHaveBeenCalled();
        });

        test("Fail action on success result", () => {
            // Arrange ---------
            var error = new Error("Expected Error");
            var result = Result.fail(error);
            var onError = vi.fn();

            // Act -------------
            var chainRef = result.ifFail(onError);

            // Assert ----------
            expect(chainRef).toBe(result);
            expect(result.fail).is.true;
            expect(onError).toHaveBeenCalledExactlyOnceWith(error);
        });
    });

    describe("Promises", () => {
        test("Wrap promise value to result", async () => {
            // Arrange ------
            var expectedValue = 42;
            var promise = Promise.resolve(expectedValue);

            // Act ----------
            var promiseWithResult = Result.promise(promise);
            var result = await promiseWithResult;

            // Assert -------
            expect(promiseWithResult).toBeInstanceOf(Promise);
            expect(result).toBeInstanceOf(Result);
            expect(result.ok).is.true;
            expect(result.value).toBe(expectedValue);
        });

        test("Wrap rejected promise to result", async () => {
            // Arrage ------
            var error = new Error("Expected Error");
            var promise = Promise.reject(error);

            // Act --------
            var promiseWithResult = Result.promise(promise);
            var result = await promiseWithResult;

            // Assert ----
            expect(promiseWithResult).toBeInstanceOf(Promise);
            expect(result).toBeInstanceOf(Result);
            expect(result.fail).is.true;
            expect(result.error).toBe(error);
        });

        test("Wrap async delegate success to result", async () => {
            // Arrange ------
            var expectedValue = 42;
            var promise = Promise.resolve(expectedValue);
            var asyncDelegate = vi.fn(() => promise);

            // Act ----------
            var promiseWithResult = Result.try(asyncDelegate);
            var result = await promiseWithResult;

            // Assert -------
            expect(asyncDelegate).toHaveBeenCalledOnce();
            expect(promiseWithResult).toBeInstanceOf(Promise);
            expect(result).toBeInstanceOf(Result);
            expect(result.ok).is.true;
            expect(result.value).toBe(expectedValue);
        });

        test("Wrap async delegate failure to result", async () => {
            // Arrage ------
            var error = new Error("Expected Error");
            var promise = Promise.reject(error);
            var asyncDelegate = vi.fn(() => promise);

            // Act --------
            var promiseWithResult = Result.try(asyncDelegate);
            var result = await promiseWithResult;

            // Assert ----
            expect(asyncDelegate).toHaveBeenCalledOnce();
            expect(promiseWithResult).toBeInstanceOf(Promise);
            expect(result).toBeInstanceOf(Result);
            expect(result.fail).is.true;
            expect(result.error).toBe(error);
        });
    });
});
