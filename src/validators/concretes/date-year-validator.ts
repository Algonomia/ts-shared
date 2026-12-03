import type { IBaseMeta} from '../validators.abstract';
import {AValidator} from '../validators.abstract';
import {EValidatorType} from '../EValidatorType';

export interface IDateYearMeta extends IBaseMeta {
    minYear?: number;
    maxYear?: number;
    columnsDisplayed?: number;
}

export class AlgoDateYearValidator extends AValidator<Date | null, IDateYearMeta> {
    readonly validatorType = EValidatorType.DateYear;

    constructor(meta: IDateYearMeta = {}) {
        super(meta);
        if (meta.required) {
            this.errorCallbacks.push(_valueRequired);
        }
        if (meta.minYear !== undefined) {
            this.errorCallbacks.push(_minYearValidator.bind(this, meta.minYear));
        }
        if (meta.maxYear !== undefined) {
            this.errorCallbacks.push(_maxYearValidator.bind(this, meta.maxYear));
        }
    }
}

function _valueRequired(value?: Date | null): null | {required: boolean} {
    if (!value) {
        return {
            required: true
        };
    }
    return null
}

function _minYearValidator(minYear: number, value?: Date | null) {
    if (!value) {
        return null;
    }
    if (value.getUTCFullYear() < minYear) {
        return {minDateExceeded: true}
    }
    return null;
}

function _maxYearValidator(maxYear: number, value?: Date | null) {
    if (!value) {
        return null;
    }
    if (value.getUTCFullYear() > maxYear) {
        return {maxDateExceeded: true}
    }
    return null;
}
