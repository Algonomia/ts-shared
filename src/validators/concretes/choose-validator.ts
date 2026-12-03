import type { IBaseMeta, IBasicErrorChecker, TAnyValidator, TCheckErrors} from '../validators.abstract';
import {ACrossValidator, ValidatorGroup} from '../validators.abstract';
import {ECrossValidatorType} from '../ECrossValidatorType';
import {EValidatorErrors} from '../errors.abstract';

export interface IChooseBranch<C> {
    validator: IBasicErrorChecker<unknown>;
    onActivate: (composite: C | null) => C;
}

export interface IChooseMeta<C> extends IBaseMeta {
    toggleText?: string;
    isOn: (composite?: C | null) => boolean;
    on: IChooseBranch<C>;
    off: IChooseBranch<C>;
}

export class AlgoChooseValidator<C> extends ACrossValidator<C | null> {
    readonly validatorType = ECrossValidatorType.Choose;

    constructor(readonly meta: IChooseMeta<C>) {
        super();
    }

    checkErrors(composite?: C | null): TCheckErrors {
        const branch = this.meta.isOn(composite) ? this.meta.on : this.meta.off;
        const errs = ValidatorGroup.collectErrors(branch.validator.checkErrors(composite));
        return errs.length > 0 ? [{[EValidatorErrors.InvalidValues]: errs}] : [];
    }

    memberValidators(): Record<string, TAnyValidator> {
        const result: Record<string, TAnyValidator> = {};
        [this.branchValidators(false), this.branchValidators(true)].forEach(branch => {
            Object.entries(branch).forEach(([key, validator]) => {
                if (!(key in result)) {
                    result[key] = validator;
                }
            });
        });
        return result;
    }

    branchValidators(isOn: boolean): Record<string, TAnyValidator> {
        const branch = isOn ? this.meta.on : this.meta.off;
        if (!(branch.validator instanceof ValidatorGroup)) {
            return {};
        }
        const result: Record<string, TAnyValidator> = {};
        Object.entries(branch.validator.validatorMap).forEach(([key, validator]) => {
            if (validator) {
                result[key] = validator;
            }
        });
        return result;
    }
}
