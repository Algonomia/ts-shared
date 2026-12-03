import {NullUndefinedUtils} from '../../../../utils/null-undefined';
import {CurrenciesUtil} from '../../../../utils/currencies';
import {TaxUnitsUtil} from '../../../../utils/tax-units';
import type {IUnit} from "../units";
import type {IMultiplier} from "../multipliers";

export enum EDimensionId {None = 'none', Money = 'money', Fte = 'fte', Rate = 'rate', Unknown = 'unknown'}

export interface IDimension {
    name: string;
    code: EDimensionId;
    unit_list: IUnit[];
    multiplier_list: IMultiplier[];
}

export interface IDimensionPower {
    dimension_id: EDimensionId;
    power: number;
}
export type TSimpleDimension = EDimensionId | IDimensionPower;
export type TMultiDimension = readonly TSimpleDimension[]; // need immutability here
export type TAnyDimension = TSimpleDimension | TMultiDimension;

function isIDimensionPower(dim: TAnyDimension): dim is IDimensionPower {
    return typeof dim === 'object' && !Array.isArray(dim) && 'dimension_id' in dim;
}

const SUPPORTED_DIMENSIONS: IDimension[] = [
    {name: 'No dimension', code: EDimensionId.None, unit_list: [], multiplier_list: []},
    {name: 'Rate', code: EDimensionId.Rate, unit_list: [], multiplier_list: [{code: '%', multiplier: 100}]},
    {name: 'FTE', code: EDimensionId.Fte, unit_list: [{code: 'fte', name: 'fte'}], multiplier_list: []},
    {
        name: 'Financial Value',
        code: EDimensionId.Money,
        unit_list: [...CurrenciesUtil.getAllCurrencies(), ...TaxUnitsUtil.getAllTaxUnits()],
        multiplier_list: [
            {code: 'k', multiplier: 0.001},
            {code: 'M', multiplier: 0.000001},
            {code: 'B', multiplier: 0.000000001}
        ]
    }
];

function getAllDimensions() {
    return [...SUPPORTED_DIMENSIONS];
}

function isNone(dim: TAnyDimension): boolean {
    if (Array.isArray(dim)) {
        return dim.every(x => isNone(x));
    } else if (isIDimensionPower(dim)) {
        return isNone(dim.dimension_id);
    }
    return NullUndefinedUtils.isNullOrUndefined(dim) || dim === EDimensionId.None;
}

function isUnknown(dim: TAnyDimension): boolean {
    if (Array.isArray(dim)) {
        return dim.some(x => isUnknown(x));
    } else if (isIDimensionPower(dim)) {
        return isUnknown(dim.dimension_id);
    }
    return dim === EDimensionId.Unknown;
}

function isSame(a: TAnyDimension, b: TAnyDimension): boolean {
    return _multiDimSig(_normalize(a)) === _multiDimSig(_normalize(b));
}

function add(...dims: TAnyDimension[]) {
    const normalizedDims = dims?.map(x => _normalize(x)) ?? [];
    const first = normalizedDims[0];
    if (dims.length === 0 || first === undefined) {
        return EDimensionId.None;
    }
    const refSig = _multiDimSig(first);
    for (let i = 1; i < normalizedDims.length; ++i) {
        const sig = _multiDimSig(normalizedDims[i]!);
        if (sig !== refSig) {
            return EDimensionId.Unknown;
        }
    }
    return first;
}

function inverse(dim: TAnyDimension): TAnyDimension {
    let inversed: TAnyDimension;
    if (Array.isArray(dim)) {
        inversed = dim.map((x: TSimpleDimension) => inverse(x)) as unknown as TMultiDimension;
    } else if (typeof dim === 'string') {
        inversed = {power: -1, dimension_id: dim};
    } else if (isIDimensionPower(dim)) {
        inversed = {power: -dim.power, dimension_id: dim.dimension_id};
    } else {
        return EDimensionId.None;
    }
    return _normalize(inversed);
}

function multiply(...dims: TAnyDimension[]) {
    if (dims.length === 0) {
        return EDimensionId.None;
    } else if (dims.length === 1) {
        return _normalize(dims[0]!);
    }
    const dimsPower = new Map<EDimensionId, number>();
    const addToMap = ((dim: TSimpleDimension) => {
        if (dim === EDimensionId.None || NullUndefinedUtils.isNullOrUndefined(dim)) {
            return;
        }
        let power: number;
        let dimId: EDimensionId;
        if (typeof dim === 'string') {
            dimId = dim;
            power = 1;
        } else {
            dimId = dim.dimension_id ?? EDimensionId.None;
            power = dim.power;
        }
        dimsPower.set(dimId, (dimsPower.get(dimId) ?? 0) + power);
    });
    dims.forEach(dim => {
        if (Array.isArray(dim)) {
            dim.forEach(x => addToMap(x));
        } else {
            addToMap(dim as TSimpleDimension);
        }
    });
    const multiDim: TMultiDimension = Array.from(dimsPower.entries()).map(
        ([dimId, power]) => ({dimension_id: dimId, power: power})
    );

    return _normalize(multiDim);
}

function _multiDimSig(dim: TAnyDimension): string {
    if (typeof dim === 'string') {
        return dim;
    } else if (!Array.isArray(dim)) {
        if (!('dimension_id' in dim)) {
            return EDimensionId.Unknown;
        } else if (!('power' in dim) || dim.power === 1) {
            return dim.dimension_id;
        } else if (dim.power === 0) {
            return EDimensionId.None;
        }
        return dim.dimension_id + '^' + dim.power;
    } else {
        return dim.map(x => _multiDimSig(x)).sort().join(', ');
    }
}

function _normalize(dim: TAnyDimension): TAnyDimension {
    if (Array.isArray(dim)) {
        const normDims = dim.map(x => _normalize(x)).filter(x => x !== EDimensionId.None) as unknown as TMultiDimension;
        if (normDims.length === 1) {
            return normDims[0]!;
        } else if (normDims.length === 0) {
            return EDimensionId.None;
        }
        return normDims;
    } else if (NullUndefinedUtils.isNullOrUndefined(dim)) {
        return EDimensionId.None;
    } else if (typeof dim === 'string') {
        return dim;
    } else if (isIDimensionPower(dim)) {
        if (dim.power === 0) {
            return EDimensionId.None;
        } else if (dim.power === 1) {
            return _normalize(dim.dimension_id);
        } else if (dim.dimension_id === EDimensionId.None) {
            return EDimensionId.None;
        }
        return dim;
    }
    return dim;
}

export const DimensionUtils = {
    isIDimensionPower,
    getAllDimensions,
    isNone,
    isUnknown,
    isSame,
    add,
    inverse,
    multiply,
};
