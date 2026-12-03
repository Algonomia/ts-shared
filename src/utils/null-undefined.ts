function isNullOrUndefined<T>(x: T): x is T & (null | undefined) {
    return x === null || x === undefined;
}

function isNotNullOrUndefined<T>(x: T): x is NonNullable<T> {
    return x !== null && x !== undefined;
}

function areSomeNullOrUndefined<T>(values: readonly T[]): boolean {
    return values.some(isNullOrUndefined);
}

function areAllNullOrUndefined<T>(values: readonly T[]): boolean {
    return values.every(isNullOrUndefined);
}

function notSomeNullOrUndefined<T>(values: readonly T[]): boolean {
    return values.every(isNotNullOrUndefined);
}

function notAllNullOrUndefined<T>(values: readonly T[]): boolean {
    return values.some(isNotNullOrUndefined);
}

export const NullUndefinedUtils = {
    isNullOrUndefined,
    isNotNullOrUndefined,
    areSomeNullOrUndefined,
    areAllNullOrUndefined,
    notSomeNullOrUndefined,
    notAllNullOrUndefined,
};
