export interface IResult<E extends Error = Error> {
    get ok(): boolean;
    get fail(): boolean;
    get error(): E | null;
}