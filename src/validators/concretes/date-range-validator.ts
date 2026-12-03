import type { IBaseMeta} from '../validators.abstract';
import {AValidator} from '../validators.abstract';
import {EValidatorType} from '../EValidatorType';

export interface IDateRange {
    start: Date;
    end: Date;
}

export interface IDateRangeMeta extends IBaseMeta {
    minDate?: Date;
    maxDate?: Date;
    with_time?: boolean;
}

export class AlgoDateRangeValidator extends AValidator<IDateRange | null, IDateRangeMeta> {
    readonly validatorType = EValidatorType.DateRange;

    constructor(meta: IDateRangeMeta = {}) {
        super(meta);
        if (meta.required) {
            this.errorCallbacks.push(_valueRequired);
        }
        if (meta.minDate) {
            this.errorCallbacks.push(_minDateValidator.bind(this, meta.minDate));
        }
        if (meta.maxDate) {
            this.errorCallbacks.push(_maxDateValidator.bind(this, meta.maxDate));
        }
        this.errorCallbacks.push(_orderValidator);
    }
}

function _valueRequired(value?: IDateRange | null): null | {required: boolean} {
    if (!value || !value.start || !value.end) {
        return { required: true };
    }
    return null;
}

function _minDateValidator(minDate: Date, value?: IDateRange | null) {
    if (!value?.start) {
        return null;
    }
    if (value.start < minDate) {
        return { minDateExceeded: true };
    }
    return null;
}

function _maxDateValidator(maxDate: Date, value?: IDateRange | null) {
    if (!value?.end) {
        return null;
    }
    if (value.end > maxDate) {
        return { maxDateExceeded: true };
    }
    return null;
}

function _orderValidator(value?: IDateRange | null) {
    if (!value?.start || !value?.end) {
        return null;
    }
    if (value.start > value.end) {
        return { notRespectedBound: true };
    }
    return null;
}
