import { z } from "zod";
import {EPeriodUnit} from './period-units.interface';
import {EDayCountType} from './day-counts.interface';

export interface IPeriod {
    value: number;
    unit: EPeriodUnit;
    dayCountType: EDayCountType;
}

const ZDayCountType = z.enum(EDayCountType);
const ZPeriodUnit = z.enum(EPeriodUnit);
const ZPeriod: z.ZodType<IPeriod> = z.object({
    value: z.number(),
    unit: ZPeriodUnit,
    dayCountType: ZDayCountType
});

export const PeriodUtils = {
    ZDayCountType,
    ZPeriodUnit,
    ZPeriod,
};
