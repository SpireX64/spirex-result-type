var FAIL = Symbol('fail')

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

    get error() { return this.#error }
}
