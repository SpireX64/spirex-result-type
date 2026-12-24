var FAIL = Symbol("fail");
var isFunc = (v) => typeof v === "function";
var isPromise = (v) =>
    v && typeof v === "object" && isFunc(v.then);

export class Result {
    // #region Static Facade Methods

    static ok(value) {
        return new Result(value);
    }

    static fail(error) {
        if (typeof error === 'string')
            error = new Error(error);
        else if (!(error instanceof Error))
            error = new Error("Fail", { cause: error });

        return new Result(FAIL, error);
    }

    static try(funcOrPromise) {
        if (isFunc(funcOrPromise))
            try { funcOrPromise = funcOrPromise() }
            catch (err) { return Result.fail(err) }

        if (isPromise(funcOrPromise))
            return funcOrPromise.then(Result.ok).catch(Result.fail);

        return Result.ok(funcOrPromise);
    }

    // #endregion

    _v;
    _e;

    constructor(value, error) {
        this._v = value;
        this._e = error || null;
    }

    get ok() {
        return this._v !== FAIL;
    }

    get fail() {
        return this._v === FAIL;
    }

    get value() {
        if (this.fail) throw this._e;
        return this._v;
    }
    get safeValue() {
        return this.fail ? undefined : this._v;
    }

    get error() {
        return this._e;
    }

    map(mapper) {
        return this.ok ? Result.ok(mapper(this._v)) : this;
    }

    or(value) {
        if (this.ok) return this._v;
        return isFunc(value) ? value(this._e) : value;
    }
}
