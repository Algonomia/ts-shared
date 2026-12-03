import type {IDayMonth} from '../../complex-values/sub-dates/sub-dates';
import { SubdateUtils} from '../../complex-values/sub-dates/sub-dates';
import type { IBaseMeta} from '../validators.abstract';
import {AValidator} from '../validators.abstract';
import {EValidatorType} from '../EValidatorType';

export interface IDayMonthMeta extends IBaseMeta {
    placeholder_2?: string;
}

export class AlgoDayMonthValidator extends AValidator<Partial<IDayMonth> | null, IDayMonthMeta> {
    readonly validatorType = EValidatorType.DayMonth;

    constructor(meta: IDayMonthMeta = {}) {
        super(meta);
        if (meta.required) {
            this.errorCallbacks.push(_valueRequired)
        }
        this.errorCallbacks.push(_schemaValidator);
    }
}

function _valueRequired(value?: Partial<IDayMonth> | null): null | {required: boolean} {
    if (!value) {
        return {
            required: true
        };
    }
    return null
}

function _schemaValidator(value?: Partial<IDayMonth> | null): {invalidSubDate: true} | null {
    if (!value) {
        return null;
    }
    try {
        SubdateUtils.ZDayMonth.parse(value)
        return null;
    } catch {
        return {invalidSubDate: true};
    }
}
