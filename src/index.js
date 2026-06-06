var FAIL = Symbol("fail");
var isPromise = (v) =>
    v && typeof v === "object" && typeof v.then === "function";

export class Result {
    static ok(value) {
        return new Result(value);
    }

    static fail(error) {
        return new Result(
            FAIL,
            error instanceof Error ? error : new Error(String(error)),
        );
    }

    static promise(p) {
        return p.then(Result.ok).catch(Result.fail);
    }

    static try(func) {
        try {
            var r = func();
            return isPromise(r) ? Result.promise(r) : Result.ok(r);
        } catch (error) {
            return Result.fail(error);
        }
    }

    #value;
    #error;

    constructor(value, error) {
        this.#value = value;
        this.#error = error || null;
    }

    get ok() {
        return this.#value !== FAIL;
    }

    get fail() {
        return this.#value === FAIL;
    }

    get value() {
        if (this.fail) throw this.#error;
        return this.#value;
    }
    get safeValue() {
        return this.fail ? undefined : this.#value;
    }

    get error() {
        return this.#error;
    }

    map(mapper) {
        return this.ok ? Result.ok(mapper(this.#value)) : this;
    }

    or(value) {
        if (this.ok) return this.#value;
        return typeof value === "function" ? value() : value;
    }

    ifOk(func) {
        this.ok && func(this.#value);
        return this;
    }

    ifFail(func) {
        this.fail && func(this.#error);
        return this;
    }

    [Symbol.toPrimitive]() {
        return +this.ok;
    }
}
