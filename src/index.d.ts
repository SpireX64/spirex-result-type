/** 
 * A function with no arguments that returns a value of type {@link R}.
 * @template R - Return value type
 */
export type Func<R> = () => R;

/**
 * A single-argument function that transforms a value of type {@link T} into type {@link R}.
 * 
 * @template T - Input value type
 * @template R - Return value type
 */
export type Delegate<T, R> = (value: T) => R;

/**
 * Minimal result interface representing success/failure state.
 * @template E - The Error type used for failures (defaults to Error).
 */
export interface IResult<E extends Error = Error> {
    /** True when the result represents success */
    get ok(): boolean;

    /** True when the result represents failure */
    get fail(): boolean;

    /** The error when the result is a failure, otherwise null */
    get error(): E | null;
}

/**
 * Result interface that carries a typed value on success
 * @template T - The value type when the result is successful
 * @template E - The Error type used for failures (defaults to Error)
 */
export interface IResultType<T, E extends Error = Error> extends IResult<E> {
    /**
     * The value when the result is successful.
     * @throws error, when is result is failure
     */
    get value(): T;

    /**
     * A safe accessor for the value:
     * returns the value on success, or `undefined` on failure.
     */
    get safeValue(): T | undefined;

    /**
     * Transform the contained value when the result is successful
     * 
     * If this result is a failure, the failure is preserved
     * and the mapped result is a failure of the same error type.
     * 
     * @template R - Mapped value type
     * @param func - Mapper function
     */
    map<R>(func: Delegate<T, R>): IResultType<R, E>;

    /**
     * Returns value or given default value, when result is failure.
     * @param def - Default value or value provider function
     */
    or(def: T | Func<T>): T;

    /**
     * Execute {@link func} only if the result is successful
     *
     * @param func - Function that receives the success value
     * @returns the same result instance to allow chaining
     */
    ifOk(func: Delegate<T, void>): IResultType<T, E>;

    /**
     * Execute {@link func} only if the result is a failure
     *
     * @param func- Function that receives the error
     * @returns the same result instance to allow chaining.
     */    
    ifFail(func: Delegate<Error, void>): IResultType<T, E>;
}

export interface IResultFactory<E extends Error = Error> {
    /** Create a success result with no value. */
    ok(): IResult<E>;

    /** 
     * Create a success result with a typed value.
     *
     * @template T - Value type.
     * @param value - Value to store in the result.
     */
    ok<T>(value: T): IResultType<T, E>;

    /**
     * Create a failure result carrying error.
     * When T is not void, returns an IResultType<T, E>, otherwise returns a plain IResult<E>.
     *
     * @template T - Promise resolution type.
     * @param promise - The promise to wrap.
     */
    fail<T = void>(
        error?: E | string,
    ): T extends void ? IResult<E> : IResultType<T, E>;

    /**
     * Convert a promise into a result-wrapping promise.
     * 
     * On fulfillment returns result with the resolved value.
     * On rejection returns a failure result with the rejection.
     * 
     * @template T - Promise resolution type.
     * @param promise - The promise to wrap.
     */
    promise<T>(promise: Promise<T>): Promise<IResultType<T, E>>;
    /**
     * Execute an async function and return a Promise that resolves to result type.
     * 
     * If the async function resolves, the returned promise resolves to an OK result containing the value.
     * If the async function rejects, the returned promise resolves to a failure result carrying the rejection.
     * 
     * @template T - Promise resolution type
     * @param func - Async function executed with try/catch semantics.
     */
    try<T>(func: Func<Promise<T>>): Promise<IResultType<T>>

    /**
     * Execute the function and return an OK result with the returned value,
     * or a failure result if throws.
     * 
     * @template T - Return type
     * @param func - Synchronous function to execute inside a try/catch.
     */
    try<T>(func: Func<T>): T extends void ? IResult<E> : IResultType<T, E>;
}

export const Result: IResultFactory;
