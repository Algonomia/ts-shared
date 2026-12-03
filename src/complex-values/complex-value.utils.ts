import {z} from "zod";
import type {IPeriod} from './periods/periods';
import { PeriodUtils} from './periods/periods';
import type {IDayMonth} from './sub-dates/sub-dates';
import { SubdateUtils} from './sub-dates/sub-dates';
import type {
    TComplexValue,
    TConstantValue,
    INumericConstant, IOperationValue
} from './complex-value.interface';
import {
    EBaseTypes,
    EValueType
} from './complex-value.interface';
import {OperatorExt} from './operators/operators';
import {EDayCountType, EDayCountTypeExt} from './periods/day-counts.interface';
import {EPeriodUnitExt} from './periods/period-units.interface';
import {DateUtils} from '../utils/dates';
import type {IScope, ITag} from './tags/tags';
import { TagUtils} from './tags/tags';

const valueTypeTitle: Record<EValueType, string> = {
    [EValueType.Constant]: 'Constant',
    [EValueType.Operation]: 'Operation',
    [EValueType.Tag]: 'Tag',
}

const baseTypeTitle: Record<EBaseTypes, string> = {
    [EBaseTypes.String]: 'Text',
    [EBaseTypes.Date]: 'Date (DD/MM/YYYY)',
    [EBaseTypes.Numeric]: 'Numeric',
    [EBaseTypes.Boolean]: 'True/False',
    [EBaseTypes.Period]: 'Period',
    [EBaseTypes.DayMonth]: 'Date (DD/MM)',
}

function display(complexValue: TComplexValue, tagList: ITag[], scopeList: IScope[]) {
    switch (complexValue.type) {
        case "operation": {
            const operatorId = complexValue?.operator_id ?? '';
            const args = complexValue?.args ?? [];
            return OperatorExt.displayOperation(operatorId, tagList, scopeList, ...args);
        }
        case "tag": {
            const displayTagValue = TagUtils.getViewValueFromCode(tagList, complexValue?.value);
            const scope = TagUtils.getViewValueFromCode(scopeList, complexValue?.scope);
            const refYear = complexValue?.years_ago ? `N-${complexValue.years_ago}` : '';
            return [displayTagValue, scope, refYear].filter(x => !!x).join(', ');
        }
        case "constant":
            return _displayConstantValue(complexValue);
    }
    try {
        return JSON.stringify(complexValue);
    } catch {
        return String(complexValue);
    }
}

function _displayConstantValue(iConst: TConstantValue): string {
    switch (iConst.expected_type) {
        case EBaseTypes.Period:
            return _displayPeriod(iConst?.value as IPeriod);
        case EBaseTypes.DayMonth:
            return _displayDayMonth(iConst?.value as IDayMonth);
        case EBaseTypes.String: return iConst?.value ?? '';
        case EBaseTypes.Boolean: return String(iConst?.value ?? '');
        case EBaseTypes.Numeric: return _displayNumeric(iConst as INumericConstant);
        case EBaseTypes.Date: {
            const date = DateUtils.convertSecTimestampToDate(iConst?.value);
            return DateUtils.dateToStdString(date) ?? '';
        }
        default:
            // Unreachable for well-typed input; kept as a runtime fallback for malformed (e.g. deserialized) values
            try {
                return JSON.stringify(iConst);
            } catch {
                return String(iConst);
            }
    }
}

function _displayPeriod(period: IPeriod): string {
    const value = period?.value ?? '';
    if (value === null || value === undefined) {
        return '';
    }
    let dayCountType = period.dayCountType === EDayCountType.Default ? '' : EDayCountTypeExt.getTmpTitleFromId(period?.dayCountType);
    if (dayCountType) {
        dayCountType = ` (${dayCountType})`;
    }
    let unit = EPeriodUnitExt.getTmpTitleFromId(period?.unit);
    if (unit) {
        unit = ` ${unit}`;
    }
    return `${value}${unit}${dayCountType}`
}

function _displayDayMonth(dayMonth: IDayMonth): string {
    const day = dayMonth?.day?.toString()?.padStart(2, '0');
    const month = dayMonth?.month?.toString()?.padStart(2, '0');
    return `${day} / ${month}`;
}

function _displayNumeric(numeric: INumericConstant): string {
    const value = numeric?.value ?? '';
    const unit = numeric?.unit;
    const dimension = numeric?.dimension;
    if (unit) {
        return `${value} ${unit}`;
    } else if (dimension) {
        return `${value} (${dimension})`;
    }
    return `${value}`
}

function complexValueExpectedOutput(complexValue?: TComplexValue, expectedOutput?: EBaseTypes | null): EBaseTypes | null {
    if (!complexValue) {
        return null;
    }
    switch (complexValue.type) {
        case EValueType.Constant: return complexValue.expected_type ?? expectedOutput ?? null;
        case EValueType.Tag: return complexValue.expected_type ?? expectedOutput ?? null;
        case EValueType.Operation: {
            const operatorExt = OperatorExt.getByIdOrId(complexValue.operator_id) as OperatorExt;
            if (!operatorExt) {
                return expectedOutput ?? null;
            }
            const args = complexValue?.args ?? [];
            return operatorExt.computeExpectedOutput(expectedOutput ?? undefined, ...args);
        }
    }
}

function operatorValueExpectedInputs(complexValue: IOperationValue, expectedOutput?: EBaseTypes | null): (EBaseTypes | null)[] {
    const operatorExt = OperatorExt.getByIdOrId(complexValue.operator_id) as OperatorExt;
    if (!operatorExt) {
        return [];
    }
    const args = complexValue?.args ?? [];
    return operatorExt.computeExpectedInputs(expectedOutput ?? undefined, ...args);
}

function operatorValuePossibleNextInputs(complexValue: IOperationValue, expectedOutput?: EBaseTypes | null): (EBaseTypes | null)[] {
    const operatorExt = OperatorExt.getByIdOrId(complexValue.operator_id) as OperatorExt;
    if (!operatorExt) {
        return [];
    }
    const args = complexValue?.args ?? [];
    return operatorExt.computePossibleNextInputs(expectedOutput ?? undefined, ...args);
}

const ZBaseTypes = z.enum(EBaseTypes);

const ZBaseValue = z.object({
    type: z.string(),
});

const ZStringConstant = z.object({
    type: z.literal("constant"),
    expected_type: z.literal("string"),
    value: z.string(),
});
const ZNumericConstant = z.object({
    type: z.literal("constant"),
    expected_type: z.literal("numeric"),
    value: z.number(),
    unit: z.string().optional().nullable(),
    dimension: z.string().optional().nullable(),
});
const ZDateConstant = z.object({
    type: z.literal("constant"),
    expected_type: z.literal("date"),
    value: z.number()
});
const ZBooleanConstant = z.object({
    type: z.literal("constant"),
    expected_type: z.literal("boolean"),
    value: z.boolean(),
});
const ZPeriodConstant = z.object({
    type: z.literal("constant"),
    expected_type: z.literal("period"),
    value: PeriodUtils.ZPeriod,
});
const ZDayMonthConstant = z.object({
    type: z.literal("constant"),
    expected_type: z.literal("day_month"),
    value: SubdateUtils.ZDayMonth,
});

const ZConstantValue = z.union([
    ZStringConstant,
    ZNumericConstant,
    ZBooleanConstant,
    ZPeriodConstant,
    ZDayMonthConstant,
    ZDateConstant
]);

const ZTagValue = ZBaseValue.extend({
    type: z.literal("tag"),
    scope: z.string().optional().nullable(),
    aggregate_by: z.string().optional().nullable(),
    expected_type: ZBaseTypes,
    value: z.string(),
});

const ZOperationValue: z.ZodType<unknown> = ZBaseValue.extend({
    type: z.literal("operation"),
    operator_id: z.string(),
    args: z.lazy(() => ZComplexValue.array()),
});

const ZComplexValue: z.ZodType<unknown> = z.lazy(() =>
    z.union([ZOperationValue, ZTagValue, ZConstantValue])
);

export const ComplexValueUtils = {
    valueTypeTitle,
    baseTypeTitle,
    display,
    complexValueExpectedOutput,
    operatorValueExpectedInputs,
    operatorValuePossibleNextInputs,
    ZBaseTypes,
    ZBaseValue,
    ZStringConstant,
    ZNumericConstant,
    ZDateConstant,
    ZBooleanConstant,
    ZPeriodConstant,
    ZDayMonthConstant,
    ZConstantValue,
    ZTagValue,
    ZOperationValue,
    ZComplexValue,
};
