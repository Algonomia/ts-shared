import type {IComplexNumber} from '../../rules-engine/operations-with-units';
import type {IRange, TResolvedValue} from './resolver.interface';
import {isComplexNumber, extractMainNumeric} from './_value-utils';

export function isRange(value: TResolvedValue): value is IRange<TResolvedValue> {
    return value !== null
        && value !== undefined
        && typeof value === 'object'
        && !Array.isArray(value)
        && (value as IRange<TResolvedValue>).nature === 'range';
}

export function toRange(values: TResolvedValue[]): IRange<TResolvedValue> {
    if (values.length === 0) {
        return {nature: 'range', values: [undefined as TResolvedValue, undefined as TResolvedValue]};
    }
    let low: TResolvedValue = values[0];
    let high: TResolvedValue = values[0];
    for (let i = 1; i < values.length; i++) {
        low = _minValue(low, values[i]);
        high = _maxValue(high, values[i]);
    }
    return {nature: 'range', values: [low, high]};
}

export function applyWithRanges(
    scalarOp: (...args: TResolvedValue[]) => TResolvedValue,
    args: TResolvedValue[]
): TResolvedValue {
    if (!args.some(isRange)) {
        return scalarOp(...args);
    }

    const boundaries: TResolvedValue[][] = args.map(a =>
        isRange(a) ? [a.values[0], a.values[1]] : [a]
    );

    const combinations = _cartesianProduct(boundaries);
    const results = combinations.map(combo => scalarOp(...combo));

    return _rangeFromResults(results);
}

function _cartesianProduct(arrays: TResolvedValue[][]): TResolvedValue[][] {
    return arrays.reduce<TResolvedValue[][]>(
        (acc, arr) => acc.flatMap(combo => arr.map(item => [...combo, item])),
        [[]]
    );
}

function _rangeFromResults(results: TResolvedValue[]): IRange<TResolvedValue> {
    if (results.length === 0) {
        return {nature: 'range', values: [undefined, undefined]};
    }

    if (isComplexNumber(results[0])) {
        return _rangeFromComplexResults(results as IComplexNumber[]);
    }

    let low: TResolvedValue = results[0];
    let high: TResolvedValue = results[0];
    for (let i = 1; i < results.length; i++) {
        low = _minValue(low, results[i]);
        high = _maxValue(high, results[i]);
    }
    return {nature: 'range', values: [low, high]};
}

function _rangeFromComplexResults(results: IComplexNumber[]): IRange<TResolvedValue> {
    const allKeys = new Set<string>();
    for (const r of results) {
        if (typeof r.value === 'object' && r.value !== null) {
            Object.keys(r.value).forEach(k => allKeys.add(k));
        }
    }

    const lowObj: Record<string, number> = {};
    const highObj: Record<string, number> = {};

    for (const key of allKeys) {
        let keyMin = Infinity;
        let keyMax = -Infinity;
        for (const r of results) {
            const val = typeof r.value === 'object' ? (r.value as Record<string, number>)[key] : r.value;
            if (val !== undefined) {
                keyMin = Math.min(keyMin, val as number);
                keyMax = Math.max(keyMax, val as number);
            }
        }
        lowObj[key] = keyMin;
        highObj[key] = keyMax;
    }

    // Only called when results[0] is a complex number, so results is non-empty
    const ref = results[0]!;
    const meta: Omit<IComplexNumber, 'value'> = {
        ...(ref.dimension !== undefined && {dimension: ref.dimension}),
        ...(ref.multiplier !== undefined && {multiplier: ref.multiplier}),
        ...(ref.precision !== undefined && {precision: ref.precision}),
    };
    const low: IComplexNumber = {value: lowObj, ...meta};
    const high: IComplexNumber = {value: highObj, ...meta};

    return {nature: 'range', values: [low, high]};
}

function _minValue(a: TResolvedValue, b: TResolvedValue): TResolvedValue {
    return extractMainNumeric(a) <= extractMainNumeric(b) ? a : b;
}

function _maxValue(a: TResolvedValue, b: TResolvedValue): TResolvedValue {
    return extractMainNumeric(a) >= extractMainNumeric(b) ? a : b;
}
