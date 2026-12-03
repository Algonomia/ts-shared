function isFiniteNumber(x: unknown): x is number {
    return typeof x === 'number' && isFinite(x);
}

function isNotFiniteNumber(x: unknown): boolean {
    return typeof x !== 'number' || !isFinite(x);
}

function toFixedNumber(x: number, precision?: number) {
    if (precision === undefined) {
        return x;
    }
    return Number(x.toFixed(precision));
}

export const NumberUtils = {
    isFiniteNumber,
    isNotFiniteNumber,
    toFixedNumber,
};
