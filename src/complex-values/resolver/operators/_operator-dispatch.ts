import {EOperatorId} from '../../operators/operators';
import type {ITypedResolvedValue} from '../resolver.interface';
import {
    executeAdd, executeSub, executeMul, executeDiv, executeMod,
    executeMin, executeMax, executeAbs, executeOpposite, executeInverse,
    executeAvg, executeGeoAvg, executeSumAbs, executeAbsSum, executeSumWhenTrue
} from './_numeric';
import {
    executeAnd, executeOr, executeNot, executeIsTrue,
    executeGt, executeGte, executeLt, executeLte, executeEq
} from './_boolean';
import {
    executeDateFrom, executeDateAdd, executeDateSub,
    executeExtractDay, executeExtractMonth, executeExtractYear, executeExtractDayMonth,
    executeDateMin, executeDateMax, executeBom, executeEom, executeNextMdEodAfter,
    executeDayBefore
} from './_date';
import {executeConcat, executeConcatWhenTrue} from './_text';
import {executeToRange} from './_range';
import {executeIdentity} from './_general';

export type TOperatorFn = (args: ITypedResolvedValue[]) => ITypedResolvedValue;

// IF is handled by short-circuit logic in _resolve-operation.ts, never reaches dispatch
function _unreachableIf(): never {
    throw new Error('IF operator is handled by short-circuit logic, not by dispatch');
}

export const OPERATOR_DISPATCH: Record<EOperatorId, TOperatorFn> = {
    [EOperatorId.Identity]: executeIdentity,
    [EOperatorId.IF]: _unreachableIf,
    [EOperatorId.AND]: executeAnd,
    [EOperatorId.OR]: executeOr,
    [EOperatorId.NOT]: executeNot,
    [EOperatorId.IsTrue]: executeIsTrue,
    [EOperatorId.GT]: executeGt,
    [EOperatorId.GTE]: executeGte,
    [EOperatorId.LT]: executeLt,
    [EOperatorId.LTE]: executeLte,
    [EOperatorId.EQ]: executeEq,
    [EOperatorId.ADD]: executeAdd,
    [EOperatorId.SUB]: executeSub,
    [EOperatorId.MUL]: executeMul,
    [EOperatorId.DIV]: executeDiv,
    [EOperatorId.MOD]: executeMod,
    [EOperatorId.MIN]: executeMin,
    [EOperatorId.MAX]: executeMax,
    [EOperatorId.ABS]: executeAbs,
    [EOperatorId.OPPOSITE]: executeOpposite,
    [EOperatorId.INVERSE]: executeInverse,
    [EOperatorId.AVG]: executeAvg,
    [EOperatorId.GEO_AVG]: executeGeoAvg,
    [EOperatorId.SUM_ABS]: executeSumAbs,
    [EOperatorId.ABS_SUM]: executeAbsSum,
    [EOperatorId.SUM_WHEN_TRUE]: executeSumWhenTrue,
    [EOperatorId.CONCAT]: executeConcat,
    [EOperatorId.CONCAT_WHEN_TRUE]: executeConcatWhenTrue,
    [EOperatorId.NEXT_MD_EOD_AFTER]: executeNextMdEodAfter,
    [EOperatorId.DATE_FROM]: executeDateFrom,
    [EOperatorId.EXTRACT_DAY]: executeExtractDay,
    [EOperatorId.EXTRACT_MONTH]: executeExtractMonth,
    [EOperatorId.EXTRACT_YEAR]: executeExtractYear,
    [EOperatorId.EXTRACT_DAY_MONTH]: executeExtractDayMonth,
    [EOperatorId.DATE_ADD]: executeDateAdd,
    [EOperatorId.DATE_SUB]: executeDateSub,
    [EOperatorId.DATE_MIN]: executeDateMin,
    [EOperatorId.DATE_MAX]: executeDateMax,
    [EOperatorId.BOM]: executeBom,
    [EOperatorId.EOM]: executeEom,
    [EOperatorId.DAY_BEFORE]: executeDayBefore,
    [EOperatorId.TO_RANGE]: executeToRange,
};

export const SHORT_CIRCUIT_OPERATORS = new Set<EOperatorId>([
    EOperatorId.IF,
]);
