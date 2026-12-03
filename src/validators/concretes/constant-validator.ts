import type { IBaseMeta} from '../validators.abstract';
import {AValidator} from '../validators.abstract';
import {EValidatorType} from '../EValidatorType';
import {EValidatorErrors} from '../errors.abstract';

export class ConstantValidator<T> extends AValidator<T, IBaseMeta> {
    readonly validatorType = EValidatorType.Constant;

    constructor(private readonly _constant: T, meta: IBaseMeta = {}) {
        super(meta);
        this.errorCallbacks.push((value?: T) =>
            value === this._constant ? null : {[EValidatorErrors.InvalidValues]: this._constant}
        );
    }
}
