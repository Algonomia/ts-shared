export namespace NullUndefinedUtils {
    export function isNullOrUndefined<T>(x: T): x is T & (null | undefined) {
        return x === null || x === undefined;
    }

    export function isNotNullOrUndefined<T>(x: T): x is NonNullable<T> {
        return x !== null && x !== undefined;
    }

    export function areSomeNullOrUndefined<T>(values: readonly T[]): boolean {
        return values.some(isNullOrUndefined);
    }

    export function areAllNullOrUndefined<T>(values: readonly T[]): boolean {
        return values.every(isNullOrUndefined);
    }

    export function notSomeNullOrUndefined<T>(values: readonly T[]): boolean {
        return values.every(isNotNullOrUndefined);
    }

    export function notAllNullOrUndefined<T>(values: readonly T[]): boolean {
        return values.some(isNotNullOrUndefined);
    }
}
