import {EBaseTypes} from '../../complex-value.interface';
import type {IPeriod} from '../../periods';
import type {IDayMonth} from '../../sub-dates';
import type {ITypedResolvedValue} from '../resolver.interface';
import {argAt} from './_args';
import { EResolverErrorCode, ResolverError} from '../resolver.interface';
import * as dateArith from '../_date-arithmetic';

function _toTimestamp(v: ITypedResolvedValue): number {
    if (typeof v.value !== 'number') {
        throw new ResolverError(EResolverErrorCode.TYPE_MISMATCH, `Expected date timestamp, got ${typeof v.value}`);
    }
    return v.value;
}

function _toPeriod(v: ITypedResolvedValue): IPeriod {
    if (v.base_type !== EBaseTypes.Period) {
        throw new ResolverError(EResolverErrorCode.TYPE_MISMATCH, `Expected period, got ${v.base_type}`);
    }
    return v.value as IPeriod;
}

function _toDayMonth(v: ITypedResolvedValue): IDayMonth {
    return v.value as IDayMonth;
}

function _toNumber(v: ITypedResolvedValue): number {
    if (typeof v.value !== 'number') {
        throw new ResolverError(EResolverErrorCode.TYPE_MISMATCH, `Expected number, got ${typeof v.value}`);
    }
    return v.value;
}

export function executeDateFrom(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {
        value: dateArith.dateFrom(_toNumber(argAt(args, 0)), _toNumber(argAt(args, 1)), _toNumber(argAt(args, 2))),
        base_type: EBaseTypes.Date,
    };
}

export function executeDateAdd(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {
        value: dateArith.dateAdd(_toTimestamp(argAt(args, 0)), _toPeriod(argAt(args, 1))),
        base_type: EBaseTypes.Date,
    };
}

export function executeDateSub(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {
        value: dateArith.dateSub(_toTimestamp(argAt(args, 0)), _toPeriod(argAt(args, 1))),
        base_type: EBaseTypes.Date,
    };
}

export function executeExtractDay(args: ITypedResolvedValue[]): ITypedResolvedValue {
    if (argAt(args, 0).base_type === EBaseTypes.DayMonth) {
        return {value: _toDayMonth(argAt(args, 0)).day, base_type: EBaseTypes.Numeric};
    }
    return {value: dateArith.extractDay(_toTimestamp(argAt(args, 0))), base_type: EBaseTypes.Numeric};
}

export function executeExtractMonth(args: ITypedResolvedValue[]): ITypedResolvedValue {
    if (argAt(args, 0).base_type === EBaseTypes.DayMonth) {
        return {value: _toDayMonth(argAt(args, 0)).month, base_type: EBaseTypes.Numeric};
    }
    return {value: dateArith.extractMonth(_toTimestamp(argAt(args, 0))), base_type: EBaseTypes.Numeric};
}

export function executeExtractYear(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {value: dateArith.extractYear(_toTimestamp(argAt(args, 0))), base_type: EBaseTypes.Numeric};
}

export function executeExtractDayMonth(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {value: dateArith.extractDayMonth(_toTimestamp(argAt(args, 0))), base_type: EBaseTypes.DayMonth};
}

export function executeDateMin(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {
        value: dateArith.dateMin(...args.map(a => _toTimestamp(a))),
        base_type: EBaseTypes.Date,
    };
}

export function executeDateMax(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {
        value: dateArith.dateMax(...args.map(a => _toTimestamp(a))),
        base_type: EBaseTypes.Date,
    };
}

export function executeBom(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {value: dateArith.beginningOfMonth(_toTimestamp(argAt(args, 0))), base_type: EBaseTypes.Date};
}

export function executeEom(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {value: dateArith.endOfMonth(_toTimestamp(argAt(args, 0))), base_type: EBaseTypes.Date};
}

export function executeNextMdEodAfter(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {
        value: dateArith.nextMdEodAfter(_toTimestamp(argAt(args, 0)), _toDayMonth(argAt(args, 1))),
        base_type: EBaseTypes.Date,
    };
}

export function executeDayBefore(args: ITypedResolvedValue[]): ITypedResolvedValue {
    return {value: dateArith.dayBefore(_toTimestamp(argAt(args, 0))), base_type: EBaseTypes.Date};
}
