import type { TNumber
} from '../../../rules-engine/operations-with-units';
import {
    Sum, Multiply, Divide, Min, Max,
    Abs, Opposite, Inverse
} from '../../../rules-engine/operations-with-units';
import type {ITypedResolvedValue} from '../resolver.interface';
import {argAt} from './_args';
import { EResolverErrorCode, ResolverError} from '../resolver.interface';
import {EBaseTypes} from '../../complex-value.interface';
import {aggregate} from '../_aggregation';

function _toTNumber(v: ITypedResolvedValue): TNumber {
    return v.value as TNumber;
}

function _numericResult(value: TNumber): ITypedResolvedValue {
    if (value === undefined) {
        throw new ResolverError(EResolverErrorCode.DIVISION_BY_ZERO, 'Operation produced undefined result');
    }
    return {value, base_type: EBaseTypes.Numeric};
}

export function executeAdd(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return _numericResult(Sum.operate(...args.map(_toTNumber)));
}

export function executeSub(args: ITypedResolvedValue[]): ITypedResolvedValue {
    const a = _toTNumber(argAt(args, 0));
    const negB = Opposite.operate(_toTNumber(argAt(args, 1)));
    return _numericResult(Sum.operate(a, negB));
}

export function executeMul(args: ITypedResolvedValue[]): ITypedResolvedValue {
    let result: TNumber = args.map(_toTNumber)[0];
    for (let i = 1; i < args.length; i++) {
        result = Multiply.operate(result, _toTNumber(args[i]!));
    }
    return _numericResult(result);
}

export function executeDiv(args: ITypedResolvedValue[]): ITypedResolvedValue {
    const divisor = _toTNumber(argAt(args, 1));
    if (divisor === 0 || divisor === undefined) {
        throw new ResolverError(EResolverErrorCode.DIVISION_BY_ZERO, 'Division by zero');
    }
    return _numericResult(Divide.operate(_toTNumber(argAt(args, 0)), divisor));
}

export function executeMod(args: ITypedResolvedValue[]): ITypedResolvedValue {
    const a = _toTNumber(argAt(args, 0));
    const b = _toTNumber(argAt(args, 1));
    if (typeof a === 'number' && typeof b === 'number') {
        if (b === 0) {
            throw new ResolverError(EResolverErrorCode.DIVISION_BY_ZERO, 'Modulo by zero');
        }
        return _numericResult(a % b);
    }
    throw new ResolverError(EResolverErrorCode.TYPE_MISMATCH, 'Modulo only supports plain numbers');
}

export function executeMin(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return _numericResult(Min.operate(...args.map(_toTNumber)));
}

export function executeMax(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return _numericResult(Max.operate(...args.map(_toTNumber)));
}

export function executeAbs(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return _numericResult(Abs.operate(_toTNumber(argAt(args, 0))));
}

export function executeOpposite(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return _numericResult(Opposite.operate(_toTNumber(argAt(args, 0))));
}

export function executeInverse(args: ITypedResolvedValue[]): ITypedResolvedValue {
    const val = _toTNumber(argAt(args, 0));
    if (val === 0) {
        throw new ResolverError(EResolverErrorCode.DIVISION_BY_ZERO, 'Inverse of zero');
    }
    return _numericResult(Inverse.operate(val));
}

export function executeAvg(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {value: aggregate(args.map(a => a.value), 'AVG'), base_type: EBaseTypes.Numeric};
}

export function executeGeoAvg(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {value: aggregate(args.map(a => a.value), 'GeoAVG'), base_type: EBaseTypes.Numeric};
}

export function executeSumAbs(args: ITypedResolvedValue[]): ITypedResolvedValue {
    const absValues = args.map(a => Abs.operate(_toTNumber(a)));
    return _numericResult(Sum.operate(...absValues));
}

export function executeAbsSum(args: ITypedResolvedValue[]): ITypedResolvedValue {
    const sum = Sum.operate(...args.map(_toTNumber));
    return _numericResult(Abs.operate(sum));
}

export function executeSumWhenTrue(args: ITypedResolvedValue[]): ITypedResolvedValue {
    const toSum: TNumber[] = [];
    for (let i = 0; i + 1 < args.length; i += 2) {
        if (args[i]!.value === true) {
            toSum.push(_toTNumber(args[i + 1]!));
        }
    }
    if (toSum.length === 0) {
        return {value: 0, base_type: EBaseTypes.Numeric};
    }
    return _numericResult(Sum.operate(...toSum));
}
