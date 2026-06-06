export type Func<R> = () => R;
export type Delegate<T, R> = (value: T) => R

export interface IResult<E extends Error = Error> {
    get ok(): boolean;
    get fail(): boolean;
    get error(): E | null;
}

export interface IResultType<T, E extends Error = Error> extends IResult<E> {
    get value(): T;
    get safeValue(): T | undefined;
    orDefault(def: T | Func<T>): T
}
