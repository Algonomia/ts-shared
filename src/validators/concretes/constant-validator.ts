import {AValidator, BaseMeta} from '../validators.abstract';
import {EValidatorType} from '../EValidatorType';
import {EValidatorErrors} from '../errors.abstract';

export class ConstantValidator extends AValidator<any, BaseMeta> {
    readonly validator_type = EValidatorType.constant;

    constructor(private readonly _constant: any, meta: BaseMeta = {}) {
        super(meta);
        this.errorCallbacks.push((value?: any) =>
            value === this._constant ? null : {[EValidatorErrors.invalidValues]: this._constant}
        );
    }
}
