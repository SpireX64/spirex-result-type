/**
 * A function with no arguments that returns a value of type {@link R}.
 *
 * @template R - Return value type.
 */
type TFunc<R> = () => R;

/**
 * A single-argument function that transforms a value of type {@link T}
 * into a value of type {@link R}.
 *
 * @template T - Input value type.
 * @template R - Return value type.
 */
type TMapperFunc<T, R> = (value: T) => R;

/** A successful result without a value */
export type TResultOk = {
    /** Always `true` for a successful result. */
    readonly ok: true;

    /** Always `false` for a successful result. */
    readonly fail: false;

    /** A successful result has no error. */
    readonly error: never;
}

/** A failed result without a value */
export type TResultFail = {
    /** Always `false` for a failed result. */
    readonly ok: false;

    /** Always `true` for a failed result. */
    readonly fail: true;

    /** The error that caused the failure. */
    readonly error: Error;
}

/**
 * Operations available on a result that can contain a value.
 *
 * @template T - Type of the value contained in a successful result.
 */
export type TResultValueOps<T> = {
    /**
     * Transforms the contained value when the result is successful.
     * A failed result is returned unchanged without calling the mapper.
     *
     * @template R - Type of the transformed value.
     * @param mapper - Function that transforms the contained value.
     * @returns A successful result containing the transformed value, or the original failure.
     */
    map<R>(mapper: TMapperFunc<T, R>): TResultValue<R>;

    /**
     * Returns the contained value when the result is successful.
     * For a failed result, returns the fallback value or calls the fallback
     * function with the error and returns its value.
     *
     * @param def - Fallback value or a function that produces one from the error.
     * @returns The contained value or the fallback value.
     */
    or(def: T | TMapperFunc<Error, T>): T;
}

/**
 * A successful result containing a value.
 *
 * @template T - Type of the contained value.
 */
export type TResultValueOk<T> = TResultOk & {
    /** The value contained in the successful result. */
    readonly value: T;

    /** The value contained in the successful result. */
    readonly safeValue: T;

    /**
     * Transforms the contained value.
     *
     * @template R - Type of the transformed value.
     * @param mapper - Function that transforms the contained value.
     * @returns A successful result containing the transformed value.
     */
    map<R>(mapper: TMapperFunc<T, R>): TResultValueOk<R>;
} & TResultValueOps<T>;

/**
 * A failed result typed by the value it could have contained on success.
 *
 * @template T - Type of the value that would be present on success.
 */
export type TResultValueFail<T> = TResultFail & {
    /**
     * A failed result has no accessible value.
     *
     * @throws The error that caused the failure.
     */
    readonly value: never;

    /** Always `undefined` for a failed result. */
    readonly safeValue: undefined;
} & TResultValueOps<T>;

/** A result that represents either success or failure without a value. */
export type TResult = TResultOk | TResultFail

/**
 * A result that represents either a successful value or a failure.
 *
 * @template T - Type of the value contained in a successful result.
 */
export type TResultValue<T> = TResultValueOk<T> | TResultValueFail<T>

/**
 * Factory methods for creating results and converting operations into results.
 */
export interface IResultFacade {
    /**
     * Creates a successful result without a value.
     *
     * @returns A successful result.
     */
    ok(): TResultOk;

    /**
     * Creates a successful result containing a value.
     *
     * @template T - Type of the value.
     * @param value - Value to store in the result.
     * @returns A successful result containing the value.
     */
    ok<T>(value: T): TResultValueOk<T>;

    /**
     * Creates a failed result without a value.
     *
     * @returns A failed result.
     */
    fail(): TResultFail;

    /**
     * Creates a failed result with the specified error.
     * Specify {@link T} as `void` for a result without a value.
     *
     * @template T - Type of the value that would be present on success.
     * @param err - Error that caused the failure.
     * @returns A failed result.
     */
    fail<T = void>(err: string | Error): T extends void ? TResultFail : TResultValueFail<T>;

    /**
     * Converts a promise into a promise that resolves to a result.
     * Fulfillment produces a successful result; rejection produces a failed result.
     *
     * @template T - Type of the promise's resolved value.
     * @param promise - Promise to convert.
     * @returns A promise that resolves to a success or failure result.
     */
    try<T>(promise: Promise<T>): T extends void ? Promise<TResult> : Promise<TResultValue<T>>

    /**
     * Executes an asynchronous function and converts its outcome into a result.
     * A fulfilled promise produces a successful result; a thrown error or rejected
     * promise produces a failed result.
     *
     * @template T - Type of the value resolved by the asynchronous function.
     * @param asyncFunc - Asynchronous function to execute.
     * @returns A promise that resolves to a success or failure result.
     */
    try<T>(asyncFunc: TFunc<Promise<T>>): T extends void ? Promise<TResult> : Promise<TResultValue<T>>;

    /**
     * Executes a synchronous function and converts its outcome into a result.
     * A returned value produces a successful result; a thrown error produces
     * a failed result.
     *
     * @template T - Type of the function's return value.
     * @param func - Synchronous function to execute.
     * @returns A success or failure result.
     */
    try<T>(func: TFunc<T>): T extends void ? TResult : TResultValue<T>;
}

/** Provides methods for creating results and wrapping synchronous or asynchronous operations. */
export declare const Result: IResultFacade;
