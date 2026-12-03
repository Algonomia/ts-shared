import type { TNumber, IComplexNumber} from '../../rules-engine/operations-with-units';
import {Sum, Multiply, Divide, Min, Max} from '../../rules-engine/operations-with-units';
import type {TResolvedValue, IHistogramEntry} from './resolver.interface';

export type TAggregateBy = 'MAX' | 'MIN' | 'AVG' | 'SUM' | 'GeoAVG' | 'CONCAT' | 'CONCAT_UNIQUE' | 'HISTOGRAM';

export function aggregate(values: TResolvedValue[], mode: TAggregateBy): TResolvedValue {
    if (values.length === 0) {
        return undefined;
    }

    switch (mode) {
        case 'SUM':
            return _aggregateSum(values);
        case 'MAX':
            return _aggregateMax(values);
        case 'MIN':
            return _aggregateMin(values);
        case 'AVG':
            return _aggregateAvg(values);
        case 'GeoAVG':
            return _aggregateGeoAvg(values);
        case 'CONCAT':
            return _aggregateConcat(values);
        case 'CONCAT_UNIQUE':
            return _aggregateConcatUnique(values);
        case 'HISTOGRAM':
            return _aggregateHistogram(values);
        default:
            return _assertNever(mode);
    }
}

function _assertNever(value: never): never {
    throw new Error(`Unexpected aggregation mode: ${value}`);
}

function _aggregateSum(values: TResolvedValue[]): TResolvedValue {
    return Sum.operate(...values as TNumber[]);
}

function _aggregateMax(values: TResolvedValue[]): TResolvedValue {
    return Max.operate(...values as TNumber[]);
}

function _aggregateMin(values: TResolvedValue[]): TResolvedValue {
    return Min.operate(...values as TNumber[]);
}

function _aggregateAvg(values: TResolvedValue[]): TResolvedValue {
    const sum = Sum.operate(...values as TNumber[]);
    if (sum === undefined) {
        return undefined;
    }
    return Divide.operate(sum, values.length);
}

function _aggregateGeoAvg(values: TResolvedValue[]): TResolvedValue {
    const validValues = values.filter(v => v !== undefined && v !== null) as TNumber[];
    if (validValues.length === 0) {
        return undefined;
    }
    let product: TNumber = validValues[0];
    for (let i = 1; i < validValues.length; i++) {
        product = Multiply.operate(product, validValues[i]);
    }
    if (product === undefined) {
        return undefined;
    }
    const n = validValues.length;
    if (typeof product === 'number') {
        return Math.pow(Math.abs(product), 1 / n) * Math.sign(product);
    }
    const complex = product as IComplexNumber;
    if (typeof complex.value === 'number') {
        return {
            ...complex,
            value: Math.pow(Math.abs(complex.value), 1 / n) * Math.sign(complex.value),
        };
    }
    const result: Record<string, number> = {};
    for (const [key, val] of Object.entries(complex.value as Record<string, number>)) {
        result[key] = Math.pow(Math.abs(val), 1 / n) * Math.sign(val);
    }
    return {...complex, value: result};
}

function _aggregateConcat(values: TResolvedValue[]): string[] {
    return values.map(v => String(v));
}

function _aggregateConcatUnique(values: TResolvedValue[]): string[] {
    return [...new Set(values.map(v => String(v)))];
}

function _aggregateHistogram(values: TResolvedValue[]): IHistogramEntry[] {
    const counts = new Map<string, number>();
    for (const v of values) {
        const key = String(v);
        counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const total = values.length;
    return Array.from(counts.entries()).map(([value, count]) => ({
        value,
        ratio: count / total,
    }));
}
