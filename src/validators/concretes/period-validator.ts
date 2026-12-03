import type {IPeriod} from '../../complex-values/periods/periods';
import { PeriodUtils} from '../../complex-values/periods/periods';
import type { IBaseMeta} from '../validators.abstract';
import {AValidator} from '../validators.abstract';
import {EValidatorType} from '../EValidatorType';

export interface IPeriodMeta extends IBaseMeta {
    placeholder_2?: string;
    placeholder_3?: string;
}

export class AlgoPeriodValidator extends AValidator<Partial<IPeriod> | null, IPeriodMeta> {
    readonly validatorType = EValidatorType.Period;

    constructor(meta: IPeriodMeta = {}) {
        super(meta);
        if (meta.required) {
            this.errorCallbacks.push(_valueRequired)
        }
        this.errorCallbacks.push(_schemaValidator);
    }
}

function _valueRequired(value?: Partial<IPeriod> | null): null | {required: boolean} {
    if (!value) {
        return {
            required: true
        };
    }
    return null
}

function _schemaValidator(value?: Partial<IPeriod> | null) {
    if (!value) {
        return null;
    }
    try {
        PeriodUtils.ZPeriod.parse(value)
        return null;
    } catch {
        return {invalidPeriod: true};
    }
}
