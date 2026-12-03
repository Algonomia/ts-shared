import { z } from "zod";
import {EMonth, EMonthExt} from './months.interface';

export interface IDayMonth {
    day: number;
    month: EMonth;
}

const ZMonth = z.enum(EMonth);

const ZDayMonth = z.object({
    month: ZMonth,
    day: z.number().int().min(1).max(31),
}).refine(({ month, day }) => {
    const nDays = EMonthExt.getNDayFromId(month);
    return day <= nDays;
}, {
    error: "Day is invalid for given month",
    path: ["day"]
})

export const SubdateUtils = {
    ZMonth,
    ZDayMonth,
};
