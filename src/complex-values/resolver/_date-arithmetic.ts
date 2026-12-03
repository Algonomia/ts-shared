import type {IPeriod} from '../periods';
import {EPeriodUnit} from '../periods/period-units.interface';
import {EDayCountType} from '../periods/day-counts.interface';
import type {IDayMonth} from '../sub-dates';
import type {EMonth} from '../sub-dates/months.interface';

function _assertNever(value: never): never {
    throw new Error(`Unexpected value: ${value}`);
}

function _timestampToUTCDate(timestamp: number): Date {
    return new Date(timestamp * 1000);
}

function _utcDateToTimestamp(date: Date): number {
    return Math.floor(date.getTime() / 1000);
}

function _addCalendarDays(date: Date, n: number): Date {
    return new Date(Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate() + n
    ));
}

function _addWorkingDays(start: Date, n: number, holidays = new Set<number>()): Date {
    let current = start;
    let added = 0;
    const direction = n >= 0 ? 1 : -1;
    const remaining = Math.abs(n);
    while (added < remaining) {
        current = _addCalendarDays(current, direction);
        const dow = current.getUTCDay();
        if (dow !== 0 && dow !== 6 && !holidays.has(_utcDateToTimestamp(current))) {
            ++added;
        }
    }
    return current;
}

function _addDays(date: Date, n: number, dayCountType: EDayCountType, holidays?: Set<number>): Date {
    switch (dayCountType) {
        case EDayCountType.Default:
        case EDayCountType.CalendarDays:
            return _addCalendarDays(date, n);
        case EDayCountType.WeekDays:
            return _addWorkingDays(date, n);
        case EDayCountType.BusinessDays:
            return _addWorkingDays(date, n, holidays);
        default:
            return _assertNever(dayCountType);
    }
}

function _addMonths(date: Date, n: number): Date {
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + n;
    const day = date.getUTCDate();
    const result = new Date(Date.UTC(year, month, day));
    // Clamp day overflow (e.g., Jan 31 + 1 month → Feb 28)
    if (result.getUTCDate() !== day) {
        return new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth(), 0));
    }
    return result;
}

function _addYears(date: Date, n: number): Date {
    return _addMonths(date, n * 12);
}

export function dateAdd(timestamp: number, period: IPeriod, holidays?: Set<number>): number {
    const date = _timestampToUTCDate(timestamp);
    let result: Date;
    switch (period.unit) {
        case EPeriodUnit.Days:
            result = _addDays(date, period.value, period.dayCountType, holidays);
            break;
        case EPeriodUnit.Weeks:
            result = _addCalendarDays(date, period.value * 7);
            break;
        case EPeriodUnit.Months:
            result = _addMonths(date, period.value);
            break;
        case EPeriodUnit.Years:
            result = _addYears(date, period.value);
            break;
        default:
            return _assertNever(period.unit);
    }
    return _utcDateToTimestamp(result);
}

export function dateSub(timestamp: number, period: IPeriod, holidays?: Set<number>): number {
    return dateAdd(timestamp, {...period, value: -period.value}, holidays);
}

const ONE_DAY: IPeriod = {value: 1, unit: EPeriodUnit.Days, dayCountType: EDayCountType.Default};

export function beginningOfMonth(timestamp: number): number {
    const date = _timestampToUTCDate(timestamp);
    return _utcDateToTimestamp(new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1)));
}

export function endOfMonth(timestamp: number): number {
    const date = _timestampToUTCDate(timestamp);
    return _utcDateToTimestamp(new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)));
}

export function dateFrom(day: number, month: number, year: number): number {
    return _utcDateToTimestamp(new Date(Date.UTC(year, month - 1, day)));
}

export function extractDay(timestamp: number): number {
    return _timestampToUTCDate(timestamp).getUTCDate();
}

export function extractMonth(timestamp: number): number {
    return _timestampToUTCDate(timestamp).getUTCMonth() + 1;
}

export function extractYear(timestamp: number): number {
    return _timestampToUTCDate(timestamp).getUTCFullYear();
}

export function extractDayMonth(timestamp: number): IDayMonth {
    const date = _timestampToUTCDate(timestamp);
    return {
        day: date.getUTCDate(),
        month: (date.getUTCMonth() + 1) as EMonth,
    };
}

export function dateMin(...timestamps: number[]): number {
    return Math.min(...timestamps);
}

export function dateMax(...timestamps: number[]): number {
    return Math.max(...timestamps);
}

export function nextMdEodAfter(timestamp: number, dayMonth: IDayMonth): number {
    const date = _timestampToUTCDate(timestamp);
    const year = date.getUTCFullYear();
    const candidate = new Date(Date.UTC(year, dayMonth.month - 1, dayMonth.day));
    const occurrence = candidate >= date
        ? candidate
        : new Date(Date.UTC(year + 1, dayMonth.month - 1, dayMonth.day));
    // End of the occurrence day, i.e. the very beginning of the following day
    return _utcDateToTimestamp(_addCalendarDays(occurrence, 1));
}

export function dayBefore(timestamp: number): number {
    return dateSub(timestamp, ONE_DAY);
}
