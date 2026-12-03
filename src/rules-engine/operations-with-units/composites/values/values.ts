import type {TAnyMultiplier} from '../multipliers';
import type {TAnyDimension} from '../dimensions';
import {NullUndefinedUtils, NumberUtils, ObjectUtils} from '../../../../utils';

export type TNumberOnlyJson = Record<string, number>;

export type TAnyNumber = number | TNumberOnlyJson;

export interface IComplexNumber {
    value: TAnyNumber;
    dimension?: TAnyDimension;
    multiplier?: TAnyMultiplier;
    precision?: number | undefined;
    original_units?: string[];
}

export type TNumber = number | IComplexNumber | undefined;

export const NO_ORIGINAL_UNIT = 'none';

export class ComplexNumberUtils {
    static mergeOriginalUnits(numbers: TNumber[]): string[] {
        const units = new Set<string>();
        for (const n of numbers) {
            if (typeof n === 'object' && n !== null) {
                n.original_units?.forEach(unit => units.add(unit.toLowerCase()));
            }
        }
        return Array.from(units).sort();
    }

    // adding a unitless number to a value with units mixes it with no unit
    static mergeAdditiveOriginalUnits(numbers: TNumber[]): string[] {
        const units = this.mergeOriginalUnits(numbers);
        if (units.length === 0 || units.includes(NO_ORIGINAL_UNIT) || !numbers.some(n => this._isUnitless(n))) {
            return units;
        }
        return [...units, NO_ORIGINAL_UNIT].sort();
    }

    private static _isUnitless(n: TNumber): boolean {
        if (typeof n === 'number') {
            return true;
        }
        return !NullUndefinedUtils.isNullOrUndefined(n) && (n.original_units?.length ?? 0) === 0;
    }

    static simplify(value: TAnyNumber) {
        if (typeof value === 'object' && '' in value && Object.keys(value).length === 1) {
            return value[''];
        }
        return value;
    }

    static isSimplified(value: TAnyNumber) {
        return typeof value === 'number' || NullUndefinedUtils.isNullOrUndefined(value);
    }

    static isZero(value: TAnyNumber) {
        if (value === 0) {
            return true;
        } else if (ObjectUtils.isObject(value) && Object.values(value).every(x => x === 0)) {
            return true;
        }
        return false;
    }

    static isNonValid(value: TAnyNumber) {
        if (NullUndefinedUtils.isNullOrUndefined(value)) {
            return true;
        } else if (ObjectUtils.isObject(value)) {
            return Object.values(value).every(x => NumberUtils.isNotFiniteNumber(x));
        } else {
            return NumberUtils.isNotFiniteNumber(value);
        }
    }

    static assembleNumbers(numbers: TNumber[] = []): Map<string, number[]> {
        if (numbers.length === 0) {
            return new Map<string, number[]>();
        }

        const mapGroupNumber = this._createMap(numbers);
        this._fillMap(numbers, mapGroupNumber);
        return this._filterMap(mapGroupNumber);
    }

    private static _createMap(numbers: TNumber[] = []): Map<string, number[]> {
        const mapGroupNumber = new Map<string, number[]>();
        numbers.forEach(x => {
            if (x === undefined || x === null || typeof x === 'number') {
                return;
            }
            if (typeof x.value === 'number') {
                return;
            } else if (NullUndefinedUtils.isNullOrUndefined(x.value)) {
                return;
            } else {
                Object.keys(x.value).forEach(key => {
                    if (!mapGroupNumber.has(key)) {
                        mapGroupNumber.set(key, []);
                    }
                });
            }
        });
        if (mapGroupNumber.size === 0) {
            mapGroupNumber.set('', []);
        }
        return mapGroupNumber;
    }

    private static _fillMap(numbers: TNumber[] = [], mapGroupNumber : Map<string, number[]>) {
        const allKeys = Array.from(mapGroupNumber.keys());

        const addToMapJson = (x: TNumberOnlyJson) => {
            Object.keys(x).forEach(k => {
                mapGroupNumber.get(k)!.push(x[k]!);
            });
        }
        const addToAllKeys = (x: number | undefined) => {
            allKeys.forEach(k => {
                mapGroupNumber.get(k)!.push(x as number);
            });
        }
        numbers.forEach(x => {
            if (x === undefined || x === null || typeof x === 'number') {
                addToAllKeys(x as number | undefined);
            } else if (typeof x.value === 'number') {
                addToAllKeys(x.value);
            } else if (NullUndefinedUtils.isNullOrUndefined(x.value)) {
                addToAllKeys(undefined);
            } else {
                addToMapJson(x.value);
            }
        });
    }

    private static _filterMap(mapGroupNumber: Map<string, number[]>) {
        const maxLength = Math.max(...Array.from(mapGroupNumber.values()).map(x => x.length));
        return new Map(Array.from(mapGroupNumber.entries()).filter(([_key, values]) => {
            return values.length === maxLength;
        }));
    }
}
