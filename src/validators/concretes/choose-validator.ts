import {ACrossValidator, AValidator, BaseMeta, BasicErrorChecker, TCheckErrors, ValidatorGroup} from '../validators.abstract';
import {ECrossValidatorType} from '../ECrossValidatorType';
import {EValidatorErrors} from '../errors.abstract';

export interface ChooseBranch<C> {
    validator: BasicErrorChecker<any>;
    onActivate: (composite: C | null) => C;
}

export interface ChooseMeta<C> extends BaseMeta {
    toggleText?: string;
    isOn: (composite?: C | null) => boolean;
    on: ChooseBranch<C>;
    off: ChooseBranch<C>;
}

export class AlgoChooseValidator<C> extends ACrossValidator<C | null> {
    readonly validator_type = ECrossValidatorType.choose;

    constructor(readonly meta: ChooseMeta<C>) {
        super();
    }

    checkErrors(composite?: C | null): TCheckErrors {
        const branch = this.meta.isOn(composite) ? this.meta.on : this.meta.off;
        const errs = ValidatorGroup.collectErrors(branch.validator.checkErrors(composite as any));
        return errs.length > 0 ? [{[EValidatorErrors.invalidValues]: errs}] : [];
    }

    memberValidators(): Record<string, AValidator<any, any>> {
        const result: Record<string, AValidator<any, any>> = {};
        [this.branchValidators(false), this.branchValidators(true)].forEach(branch => {
            Object.entries(branch).forEach(([key, validator]) => {
                if (!(key in result)) {
                    result[key] = validator;
                }
            });
        });
        return result;
    }

    branchValidators(on: boolean): Record<string, AValidator<any, any>> {
        const branch = on ? this.meta.on : this.meta.off;
        if (!(branch.validator instanceof ValidatorGroup)) {
            return {};
        }
        const result: Record<string, AValidator<any, any>> = {};
        Object.entries(branch.validator.validatorMap).forEach(([key, validator]) => {
            if (validator) {
                result[key] = validator;
            }
        });
        return result;
    }
}
