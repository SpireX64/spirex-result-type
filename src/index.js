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

    _value;
    _error;

    constructor(value, error) {
        this._value = value;
        this._error = error || null;
    }

    get ok() {
        return this._value !== FAIL;
    }

    get fail() {
        return this._value === FAIL;
    }

    get value() {
        if (this.fail) throw this._error;
        return this._value;
    }
    get safeValue() {
        return this.fail ? undefined : this._value;
    }

    get error() {
        return this._error;
    }

    map(mapper) {
        return this.ok ? Result.ok(mapper(this._value)) : this;
    }

    or(value) {
        if (this.ok) return this._value;
        return typeof value === "function" ? value() : value;
    }

    [Symbol.toPrimitive]() {
        return +this.ok;
    }
}
