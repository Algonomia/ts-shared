export enum ETimeUnit {
    Milliseconds = 'milliseconds',
    Seconds = 'seconds',
    Minutes = 'minutes',
    Hours = 'hours',
    Days = 'days',
    Weeks = 'weeks'
}

const DAYS_IN_WEEK = 7;
const HOURS_IN_DAY = 24;
const MINUTES_IN_HOUR = 60;
const SECONDS_IN_MINUTE = 60;
const MS_IN_SECONDS = 1000;
const SECONDS_IN_MS = 0.001;

const MINUTES_IN_DAY = MINUTES_IN_HOUR * HOURS_IN_DAY;
const MINUTES_IN_WEEK = DAYS_IN_WEEK * MINUTES_IN_DAY;

const SECONDS_IN_HOUR = SECONDS_IN_MINUTE * MINUTES_IN_HOUR;
const SECONDS_IN_DAY = SECONDS_IN_HOUR * HOURS_IN_DAY;
const SECONDS_IN_WEEK = SECONDS_IN_DAY * DAYS_IN_WEEK;

const MS_IN_MINUTE = MS_IN_SECONDS * SECONDS_IN_MINUTE;
const MS_IN_HOUR = MS_IN_MINUTE * MINUTES_IN_HOUR;
const MS_IN_DAY = MS_IN_HOUR * HOURS_IN_DAY;
const MS_IN_WEEK = MS_IN_DAY * DAYS_IN_WEEK;

function toMs(time?: number, timeUnit?: ETimeUnit) {
    if (!time || !timeUnit) {
        return time;
    }
    switch (timeUnit) {
        case ETimeUnit.Milliseconds: return time;
        case ETimeUnit.Seconds: return MS_IN_SECONDS * time;
        case ETimeUnit.Minutes: return MS_IN_MINUTE * time;
        case ETimeUnit.Hours: return MS_IN_HOUR * time;
        case ETimeUnit.Days: return MS_IN_DAY * time;
        case ETimeUnit.Weeks: return MS_IN_WEEK * time;
        default: return time;
    }
}

function toSecs(time?: number, timeUnit?: ETimeUnit) {
    if (!time || !timeUnit) {
        return time;
    }
    switch (timeUnit) {
        case ETimeUnit.Milliseconds: return Math.floor(SECONDS_IN_MS * time);
        case ETimeUnit.Seconds: return time;
        case ETimeUnit.Minutes: return SECONDS_IN_MINUTE * time;
        case ETimeUnit.Hours: return SECONDS_IN_HOUR * time;
        case ETimeUnit.Days: return SECONDS_IN_DAY * time;
        case ETimeUnit.Weeks: return SECONDS_IN_WEEK * time;
        default: return time;
    }
}

function toMinutes(time?: number, timeUnit?: ETimeUnit) {
    if (!time || !timeUnit) {
        return time;
    }
    switch (timeUnit) {
        case ETimeUnit.Milliseconds: return Math.floor(time / MS_IN_MINUTE);
        case ETimeUnit.Seconds: return Math.floor(time / SECONDS_IN_MINUTE);
        case ETimeUnit.Minutes: return time;
        case ETimeUnit.Hours: return time * MINUTES_IN_HOUR;
        case ETimeUnit.Days: return time * MINUTES_IN_DAY;
        case ETimeUnit.Weeks: return time * MINUTES_IN_WEEK;
    }
}

function toMinutesAndSeconds(time?: number, timeUnit: ETimeUnit = ETimeUnit.Milliseconds) {
    if (!time) {
        return { minutes: 0, seconds: 0 };
    }

    const minutes = toMinutes(time, timeUnit)!;
    const seconds = toOverflowSecsFromMinute(time, timeUnit)!;

    return { minutes, seconds };
}

function toOverflowSecsFromMinute(time?: number, timeUnit: ETimeUnit = ETimeUnit.Milliseconds) {
    if (!time || !timeUnit) {
        return time;
    }
    return toSecs(time, timeUnit)! % SECONDS_IN_MINUTE;
}

function computeTimeDiffInDay(timestamp: number) {
    const singular = {
        second: 'Shared.PeriodUnit.Singular.Second',
        minute: 'Shared.PeriodUnit.Singular.Minute',
        hour: 'Shared.PeriodUnit.Singular.Hour',
        day: 'Shared.PeriodUnit.Singular.Day',
    };

    const plural = {
        second: 'Shared.PeriodUnit.Plural.Seconds',
        minute: 'Shared.PeriodUnit.Plural.Minutes',
        hour: 'Shared.PeriodUnit.Plural.Hours',
        day: 'Shared.PeriodUnit.Plural.Days',
    };

    const diffMs = Math.abs(timestamp - Date.now());

    const seconds = Math.floor(diffMs / TimeUtils.ms_in_seconds);
    const minutes = Math.floor(diffMs / TimeUtils.ms_in_minute);
    const hours = Math.floor(diffMs / TimeUtils.ms_in_hour);
    const days = Math.floor(diffMs / TimeUtils.ms_in_day);

    if (days >= 1) {
        return {
            number: days,
            text: days > 1 ? plural.day : singular.day
        };
    } else if (hours >= 1) {
        return {
            number: hours,
            text: hours > 1 ? plural.hour : singular.hour
        };
    } else if (minutes >= 1) {
        return {
            number: minutes,
            text: minutes > 1 ? plural.minute : singular.minute
        };
    } else {
        return {
            number: seconds,
            text: seconds > 1 ? plural.second : singular.second
        };
    }
}

export const TimeUtils = {
    days_in_week: DAYS_IN_WEEK,
    hours_in_day: HOURS_IN_DAY,
    minutes_in_hour: MINUTES_IN_HOUR,
    seconds_in_minute: SECONDS_IN_MINUTE,
    ms_in_seconds: MS_IN_SECONDS,
    seconds_in_ms: SECONDS_IN_MS,
    minutes_in_day: MINUTES_IN_DAY,
    minutes_in_week: MINUTES_IN_WEEK,
    seconds_in_hour: SECONDS_IN_HOUR,
    seconds_in_day: SECONDS_IN_DAY,
    seconds_in_week: SECONDS_IN_WEEK,
    ms_in_minute: MS_IN_MINUTE,
    ms_in_hour: MS_IN_HOUR,
    ms_in_day: MS_IN_DAY,
    ms_in_week: MS_IN_WEEK,
    toMs,
    toSecs,
    toMinutes,
    toMinutesAndSeconds,
    toOverflowSecsFromMinute,
    computeTimeDiffInDay,
};
