import type { TAnyDimension} from '../dimensions';
import {DimensionUtils, EDimensionId} from '../dimensions';
import type { TAnyMultiplier} from '../multipliers';
import {EMultiplierId} from '../multipliers';
import type { TAnyNumber, TNumber} from '../values';
import {NO_ORIGINAL_UNIT} from '../values';
import {CurrenciesUtil, NullUndefinedUtils, NumberUtils} from '../../../../utils';

export enum ECurrencyDisplayMode {Main = 'main', Local = 'local'}

export interface IProjectedNumber {
    value: number;
    unit: string;
    multiplier: TAnyMultiplier;
    precision: number | undefined;
    isMixed: boolean;
}

export class ComplexNumberDisplay {
    static readonly UNKNOWN_UNIT_SYMBOL = '¤';

    private readonly _mainCurrency: string;

    constructor(mainCurrency: string) {
        this._mainCurrency = mainCurrency.toLowerCase();
    }

    project(n: TNumber, mode: ECurrencyDisplayMode): IProjectedNumber | undefined {
        if (NullUndefinedUtils.isNullOrUndefined(n)) {
            return undefined;
        }
        if (typeof n === 'number') {
            return NumberUtils.isFiniteNumber(n) ?
                {value: n, unit: '', multiplier: EMultiplierId.None, precision: undefined, isMixed: false} :
                undefined;
        }
        const originalUnits = n.original_units ?? [];
        const valueUnits = originalUnits.filter(unit => unit !== NO_ORIGINAL_UNIT);
        const selected = this._selectKeyedValue(n.value, valueUnits, mode);
        if (!selected) {
            return undefined;
        }
        return {
            value: selected.value,
            unit: _unitOf(n.dimension, selected.key, originalUnits),
            multiplier: n.multiplier ?? EMultiplierId.None,
            precision: n.precision,
            isMixed: valueUnits.length > 1
        };
    }

    projectAll(numbers: TNumber[], mode: ECurrencyDisplayMode): (IProjectedNumber | undefined)[] {
        const projected = numbers.map(n => this.project(n, mode));
        const units = new Set(projected.filter(p => !!p?.unit).map(p => p!.unit));
        if (units.size <= 1) {
            return projected;
        }
        return projected.map(p => p?.unit ? {...p, unit: ComplexNumberDisplay.UNKNOWN_UNIT_SYMBOL} : p);
    }

    format(n: IProjectedNumber | undefined, locale?: string): string {
        if (!n) {
            return '';
        }
        const value = this.displayedValue(n);
        if (NumberUtils.isNotFiniteNumber(value)) {
            return '';
        }
        const formatted = new Intl.NumberFormat(locale, {maximumFractionDigits: 20}).format(value);
        const unitSuffix = this.suffix(n.multiplier, n.unit);
        return unitSuffix ? formatted + ' ' + unitSuffix : formatted;
    }

    displayedValue(n: IProjectedNumber): number {
        return NumberUtils.toFixedNumber(n.value / _multiplierFactor(n.multiplier), n.precision);
    }

    suffix(multiplier: TAnyMultiplier, unit: string): string {
        const prefix = _multiplierPrefix(multiplier);
        const symbol = _unitSymbol(unit);
        return [prefix, symbol].filter(x => !!x).join(_isSymbolic(unit) ? '' : '-');
    }

    private _selectKeyedValue(value: TAnyNumber, originalUnits: string[], mode: ECurrencyDisplayMode): IKeyedValue | undefined {
        if (typeof value === 'number') {
            return NumberUtils.isFiniteNumber(value) ? {value: value, key: originalUnits.length === 1 ? originalUnits[0]! : ''} : undefined;
        }
        switch (mode) {
            case ECurrencyDisplayMode.Local:
                if (originalUnits.length === 1 && (originalUnits[0]!) in value) {
                    return _keyedValue(value, originalUnits[0]!);
                }
                if (this._mainCurrency in value) {
                    return _keyedValue(value, this._mainCurrency);
                }
                return _anyKeyedValue(value);
            case ECurrencyDisplayMode.Main:
                return this._mainCurrency in value ? _keyedValue(value, this._mainCurrency) : undefined;
            default:
                return _assertNever(mode);
        }
    }
}

interface IKeyedValue {
    value: number;
    key: string;
}

function _keyedValue(value: Record<string, number>, key: string): IKeyedValue | undefined {
    const keyedValue = value[key];
    return NumberUtils.isFiniteNumber(keyedValue) ? {value: keyedValue, key: key} : undefined;
}

function _anyKeyedValue(value: Record<string, number>): IKeyedValue | undefined {
    const key = Object.keys(value).find(k => NumberUtils.isFiniteNumber(value[k]));
    return key === undefined ? undefined : {value: value[key]!, key: key};
}

function _unitOf(dimension: TAnyDimension | undefined, key: string, originalUnits: string[]): string {
    const dim = dimension ?? EDimensionId.None;
    if (DimensionUtils.isNone(dim)) {
        return '';
    }
    if (typeof dim !== 'string') {
        return ComplexNumberDisplay.UNKNOWN_UNIT_SYMBOL;
    }
    const singleOriginalUnit = originalUnits.length === 1 ? originalUnits[0] : undefined;
    switch (dim) {
        case EDimensionId.None:
            return '';
        case EDimensionId.Rate:
            return '';
        case EDimensionId.Money:
            return key || ComplexNumberDisplay.UNKNOWN_UNIT_SYMBOL;
        case EDimensionId.Fte:
            return singleOriginalUnit ?? 'fte';
        case EDimensionId.Unknown:
            return singleOriginalUnit ?? ComplexNumberDisplay.UNKNOWN_UNIT_SYMBOL;
        default:
            return _assertNever(dim);
    }
}

const MULTIPLIER_IDS: Record<EMultiplierId, {factor: number, prefix: string}> = {
    [EMultiplierId.None]: {factor: 1, prefix: ''},
    [EMultiplierId.Percent]: {factor: 0.01, prefix: '%'},
    [EMultiplierId.Thousands]: {factor: 1e3, prefix: 'k'},
    [EMultiplierId.Millions]: {factor: 1e6, prefix: 'M'},
    [EMultiplierId.Billions]: {factor: 1e9, prefix: 'G'}
};

const SI_PREFIXES = new Map<number, string>([
    [1e24, 'Y'], [1e21, 'Z'], [1e18, 'E'], [1e15, 'P'], [1e12, 'T'], [1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [10, 'da'], [1, ''],
    [0.1, 'd'], [0.01, 'c'], [0.001, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f'], [1e-18, 'a'], [1e-21, 'z'], [1e-24, 'y']
]);

function _multiplierFactor(multiplier: TAnyMultiplier): number {
    if (NullUndefinedUtils.isNullOrUndefined(multiplier)) {
        return 1;
    }
    if (typeof multiplier === 'number') {
        return multiplier || 1;
    }
    return MULTIPLIER_IDS[multiplier].factor;
}

function _multiplierPrefix(multiplier: TAnyMultiplier): string {
    if (NullUndefinedUtils.isNullOrUndefined(multiplier)) {
        return '';
    }
    if (typeof multiplier === 'number') {
        return SI_PREFIXES.get(multiplier) ?? '';
    }
    return MULTIPLIER_IDS[multiplier].prefix;
}

const CURRENCY_SYMBOLS = new Map<string, string>(
    CurrenciesUtil.getAllCurrencies().filter(x => !!x.symbol).map(x => [x.code, x.symbol])
);

function _unitSymbol(unit: string): string {
    return CURRENCY_SYMBOLS.get(unit.toUpperCase()) ?? unit;
}

function _isSymbolic(unit: string): boolean {
    if (unit === ComplexNumberDisplay.UNKNOWN_UNIT_SYMBOL) {
        return true;
    }
    const symbol = CURRENCY_SYMBOLS.get(unit.toUpperCase());
    return !!symbol && symbol !== unit.toUpperCase();
}

function _assertNever(value: never): never {
    throw new Error(`ComplexNumberDisplay: unexpected variant ${value}`);
}
