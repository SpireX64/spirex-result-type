export type Func<R> = () => R;
export type Delegate<T, R> = (value: T) => R;

export interface IResult<E extends Error = Error> {
    get ok(): boolean;
    get fail(): boolean;
    get error(): E | null;
}

export interface IResultType<T, E extends Error = Error> extends IResult<E> {
    get value(): T;
    get safeValue(): T | undefined;
    map<R>(func: Delegate<T, R>): IResultType<R, E>;
    or(def: T | Func<T>): T;
    ifOk(func: Delegate<T, void>): IResultType<T, E>;
    ifFail(func: Delegate<Error, void>): IResultType<T, E>;
}

export interface IResultFactory<E extends Error = Error> {
    ok(): IResult<E>;
    ok<T>(value: T): IResultType<T, E>;
    fail<T = void>(
        error?: E | string,
    ): T extends void ? IResult<E> : IResultType<T, E>;
    promise<T>(promise: Promise<T>): Promise<IResultType<T, E>>;
    try<T>(func: Func<T>): T extends void ? IResult<E> : IResultType<T, E>;
}

export const Result: IResultFactory;
